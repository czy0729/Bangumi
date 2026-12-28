/*
 * @Author: czy0729
 * @Date: 2026-12-18 21:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 00:00:00
 *
 * 时间窗冷却: 内存与本地存储两种模式, key 隔离与边界判断
 */
jest.mock('../../storage', () => ({
  getAllKeys: jest.fn(async () => []),
  getStorage: jest.fn(),
  removeStorage: jest.fn(),
  setStorage: jest.fn()
}))

jest.mock('../../thirdParty/date', () => ({
  getTimestamp: jest.fn()
}))

import { getAllKeys, getStorage, removeStorage, setStorage } from '../../storage'
import { getTimestamp } from '../../thirdParty/date'
import { createCooldown } from '../cooldown'

const getAllKeysMock = getAllKeys as jest.Mock
const getStorageMock = getStorage as jest.Mock
const setStorageMock = setStorage as jest.Mock
const removeStorageMock = removeStorage as jest.Mock
const getTimestampMock = getTimestamp as jest.Mock

beforeEach(() => {
  jest.clearAllMocks()
  getTimestampMock.mockReturnValue(1000)
  getAllKeysMock.mockResolvedValue([])
  getStorageMock.mockResolvedValue(0)
  setStorageMock.mockResolvedValue(undefined)
  removeStorageMock.mockResolvedValue(undefined)
})

describe('内存模式', () => {
  it('初始不在冷却期, mark 后按 ttl 冷却', async () => {
    const cooldown = createCooldown('subject.test', { ttl: 60 })

    expect(await cooldown.cooling('1')).toBe(false)

    await cooldown.mark('1')
    expect(await cooldown.cooling('1')).toBe(true)

    getTimestampMock.mockReturnValue(1059)
    expect(await cooldown.cooling('1')).toBe(true)

    // 到达 ttl 边界即视为冷却结束
    getTimestampMock.mockReturnValue(1060)
    expect(await cooldown.cooling('1')).toBe(false)
  })

  it('不同 key 的冷却互不影响', async () => {
    const cooldown = createCooldown('subject.test', { ttl: 60 })

    await cooldown.mark('1')

    expect(await cooldown.cooling('1')).toBe(true)
    expect(await cooldown.cooling('2')).toBe(false)
  })

  it('ttl 为 0 时永不冷却', async () => {
    const cooldown = createCooldown('subject.test', { ttl: 0 })

    await cooldown.mark('1')
    expect(await cooldown.cooling('1')).toBe(false)
  })
})

describe('持久化模式', () => {
  it('首次读取 storage 并缓存结果, 冷却判断与存储值一致', async () => {
    getStorageMock.mockResolvedValue(1000)
    const cooldown = createCooldown('subject.rec', { ttl: 60, persist: true })

    getTimestampMock.mockReturnValue(1030)
    expect(await cooldown.cooling(123)).toBe(true)
    expect(await cooldown.cooling(123)).toBe(true)

    expect(getStorageMock).toHaveBeenCalledTimes(1)
    expect(getStorageMock).toHaveBeenCalledWith('throttle|subject.rec|123')
  })

  it('存储值为空时视为未冷却并缓存空结果', async () => {
    getStorageMock.mockResolvedValue(undefined)
    const cooldown = createCooldown('subject.rec', { ttl: 60, persist: true })

    expect(await cooldown.cooling(123)).toBe(false)
    expect(await cooldown.cooling(123)).toBe(false)
    expect(getStorageMock).toHaveBeenCalledTimes(1)
  })

  it('mark 同时写入内存与 storage 派生 key', async () => {
    const cooldown = createCooldown('subject.rec', { ttl: 60, persist: true })

    getTimestampMock.mockReturnValue(2000)
    await cooldown.mark(123)

    expect(setStorageMock).toHaveBeenCalledWith('throttle|subject.rec|123', 2000)
    expect(await cooldown.cooling(123)).toBe(true)
  })

  it('mark 可指定时间戳', async () => {
    const cooldown = createCooldown('subject.rec', { ttl: 60, persist: true })

    getTimestampMock.mockReturnValue(2000)
    await cooldown.mark('1', 1950)

    expect(setStorageMock).toHaveBeenCalledWith('throttle|subject.rec|1', 1950)
    expect(await cooldown.cooling('1')).toBe(true)
    getTimestampMock.mockReturnValue(2010)
    expect(await cooldown.cooling('1')).toBe(false)
  })

  it('冷却过期后移除存储键并视为未冷却', async () => {
    getStorageMock.mockResolvedValue(1000)
    const cooldown = createCooldown('subject.rec', { ttl: 60, persist: true })

    getTimestampMock.mockReturnValue(1060)
    expect(await cooldown.cooling('1')).toBe(false)
    expect(removeStorageMock).toHaveBeenCalledWith('throttle|subject.rec|1')
    expect(await cooldown.cooling('1')).toBe(false)
    expect(removeStorageMock).toHaveBeenCalledTimes(1)
    expect(getStorageMock).toHaveBeenCalledTimes(1)
  })

  it('读取 storage 期间发生 mark 时以内存中的新值为准', async () => {
    let resolveStorage: (value: number) => void = () => {}
    getStorageMock.mockReturnValue(
      new Promise<number>(resolve => {
        resolveStorage = resolve
      })
    )
    const cooldown = createCooldown('subject.rec', { ttl: 60, persist: true })

    const pending = cooldown.cooling('1')
    getTimestampMock.mockReturnValue(2000)
    await cooldown.mark('1')
    resolveStorage(1000)

    expect(await pending).toBe(true)
    getTimestampMock.mockReturnValue(2061)
    expect(await cooldown.cooling('1')).toBe(false)
    expect(getStorageMock).toHaveBeenCalledTimes(1)
  })

  it('过期清理前发现内存已被 mark 更新时按新值判断, 不删除存储', async () => {
    let resolveStorage: (value: number) => void = () => {}
    getStorageMock.mockReturnValue(
      new Promise<number>(resolve => {
        resolveStorage = resolve
      })
    )
    const cooldown = createCooldown('subject.rec', { ttl: 60, persist: true })

    getTimestampMock.mockReturnValue(1060)
    const pending = cooldown.cooling('1')
    resolveStorage(1000)

    // 在读取完成、冷却判断继续前插入 mark, 使内存值领先于本次读到的旧值
    let markPromise: Promise<void>
    queueMicrotask(() => {
      getTimestampMock.mockReturnValue(2000)
      markPromise = cooldown.mark('1')
    })

    expect(await pending).toBe(true)
    await markPromise
    expect(removeStorageMock).not.toHaveBeenCalled()
  })

  it('创建时清理该策略下已过期的存储键, 保留其他策略与未过期键', async () => {
    getAllKeysMock.mockResolvedValue([
      'throttle|subject.rec|1',
      'throttle|subject.rec|2',
      'throttle|subject.rec',
      'throttle|subject.html|1',
      'Tag|rank|1'
    ])
    getStorageMock.mockImplementation(async (key: string) => {
      if (key === 'throttle|subject.rec|2') return 1010
      return 1000
    })
    getTimestampMock.mockReturnValue(1060)

    createCooldown('subject.rec', { ttl: 60, persist: true })
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(removeStorageMock).toHaveBeenCalledTimes(2)
    expect(removeStorageMock).toHaveBeenCalledWith('throttle|subject.rec|1')
    expect(removeStorageMock).toHaveBeenCalledWith('throttle|subject.rec')
  })
})