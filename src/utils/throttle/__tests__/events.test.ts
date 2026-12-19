/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 22:20:06
 *
 * 节流事件: 放行 / 拦截 / 配额原因与判定依据
 */
jest.mock('../../storage', () => ({
  getStorage: jest.fn(),
  removeStorage: jest.fn(),
  setStorage: jest.fn()
}))

jest.mock('../../thirdParty/date', () => ({
  getTimestamp: jest.fn()
}))

import { getStorage, removeStorage, setStorage } from '../../storage'
import { getTimestamp } from '../../thirdParty/date'
import { createCooldown } from '../cooldown'
import { subscribeThrottle } from '../events'
import { takeQuota } from '../quota'

import type { ThrottleEvent } from '../events'

const getStorageMock = getStorage as jest.Mock
const setStorageMock = setStorage as jest.Mock
const removeStorageMock = removeStorage as jest.Mock
const getTimestampMock = getTimestamp as jest.Mock

let events: ThrottleEvent[] = []

beforeEach(() => {
  jest.clearAllMocks()
  events = []
  subscribeThrottle(event => events.push(event))
  getTimestampMock.mockReturnValue(1000)
  getStorageMock.mockResolvedValue(0)
  setStorageMock.mockResolvedValue(undefined)
  removeStorageMock.mockResolvedValue(undefined)
})

afterEach(() => {
  subscribeThrottle(null)
})

describe('冷却事件', () => {
  it('首次无记录放行, mark 后拦截并带剩余时间', async () => {
    const cooldown = createCooldown('subject.rec', { ttl: 60 })

    expect(await cooldown.cooling('1')).toBe(false)
    expect(events[0]).toMatchObject({
      kind: 'cooldown',
      name: 'subject.rec',
      key: '1',
      verdict: 'allow',
      reason: 'empty',
      source: 'none'
    })

    getTimestampMock.mockReturnValue(1010)
    await cooldown.mark('1')
    expect(events[1]).toMatchObject({
      kind: 'mark',
      name: 'subject.rec',
      key: '1',
      timestamp: 1010,
      previous: 0,
      ttl: 60,
      persist: false
    })

    getTimestampMock.mockReturnValue(1030)
    expect(await cooldown.cooling('1')).toBe(true)
    expect(events[2]).toMatchObject({
      kind: 'cooldown',
      verdict: 'block',
      reason: 'cooling',
      markedAt: 1010,
      remain: 40,
      source: 'memory'
    })
  })

  it('过期放行并带超出时长', async () => {
    const cooldown = createCooldown('subject.rec', { ttl: 60 })

    getTimestampMock.mockReturnValue(1000)
    await cooldown.mark('1')
    getTimestampMock.mockReturnValue(1075)
    expect(await cooldown.cooling('1')).toBe(false)
    expect(events[1]).toMatchObject({
      verdict: 'allow',
      reason: 'expired',
      markedAt: 1000,
      expiredAgo: 15
    })
  })

  it('ttl <= 0 永不冷却', async () => {
    const cooldown = createCooldown('subject.rec', { ttl: 0 })

    expect(await cooldown.cooling('1')).toBe(false)
    expect(events[0]).toMatchObject({
      verdict: 'allow',
      reason: 'disabled'
    })
  })

  it('持久化冷却带 storage 来源', async () => {
    getStorageMock.mockResolvedValue(1000)
    const cooldown = createCooldown('subject.rec', { ttl: 60, persist: true })

    getTimestampMock.mockReturnValue(1030)
    expect(await cooldown.cooling('1')).toBe(true)
    expect(events[0]).toMatchObject({
      verdict: 'block',
      reason: 'cooling',
      remain: 30,
      persist: true,
      source: 'storage'
    })
  })

  it('读取 storage 期间发生 mark 时 remain 不超过 ttl', async () => {
    let resolveStorage: (value: number) => void = () => {}
    getStorageMock.mockReturnValue(
      new Promise<number>(resolve => {
        resolveStorage = resolve
      })
    )
    const cooldown = createCooldown('subject.rec', { ttl: 60, persist: true })

    getTimestampMock.mockReturnValue(1000)
    const pending = cooldown.cooling('1')
    getTimestampMock.mockReturnValue(2000)
    await cooldown.mark('1')
    resolveStorage(1000)

    expect(await pending).toBe(true)
    const last = events[events.length - 1]
    expect(last).toMatchObject({ kind: 'cooldown', verdict: 'block', reason: 'cooling' })
    expect(last.kind === 'cooldown' && last.remain).toBe(60)
    expect(last.kind === 'cooldown' && last.remain <= last.ttl).toBe(true)
  })

  it('mark 记录覆盖前值', async () => {
    const cooldown = createCooldown('subject.rec', { ttl: 60 })

    getTimestampMock.mockReturnValue(1000)
    await cooldown.mark('1')
    getTimestampMock.mockReturnValue(1020)
    await cooldown.mark('1')
    expect(events[1]).toMatchObject({
      kind: 'mark',
      timestamp: 1020,
      previous: 1000
    })
  })
})

describe('配额事件', () => {
  it('放行带占用序号, 满额拦截', () => {
    const name = 'events.quota.test'

    expect(takeQuota(name, 2)).toBe(true)
    expect(takeQuota(name, 2)).toBe(true)
    expect(takeQuota(name, 2)).toBe(false)

    expect(events[0]).toMatchObject({
      kind: 'quota',
      verdict: 'allow',
      reason: 'quota-ok',
      usedBefore: 0,
      usedAfter: 1,
      limit: 2
    })
    expect(events[1]).toMatchObject({
      verdict: 'allow',
      reason: 'quota-ok',
      usedBefore: 1,
      usedAfter: 2,
      limit: 2
    })
    expect(events[2]).toMatchObject({
      verdict: 'block',
      reason: 'quota-full',
      usedBefore: 2,
      usedAfter: 2,
      limit: 2
    })
  })
})
