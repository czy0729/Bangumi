/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 00:00:00
 *
 * 验证文库检索: 动画化与分级的未知取值不应被当成「否」
 */
jest.mock('../../cache', () => ({
  ensureRecordLimit: jest.fn()
}))

// utils barrel 会连带加载 reanimated (ESM), 这里只接被测模块用到的导出
jest.mock('../../index', () => ({
  getTimestamp: () => 1000000,
  isArray: (value: unknown) => Array.isArray(value)
}))

jest.mock('../../thirdParty/protobuf', () => ({
  decode: jest.fn(),
  get: jest.fn()
}))

import { decode } from '../../thirdParty/protobuf'
import { init, search } from '../wenku'

/** m: 1 已动画化; x: 1 限制 */
const ITEMS = [{ id: 1, m: 1, x: 1 }, { id: 2, x: 0 }, { id: 3 }]

beforeAll(async () => {
  // wenku 的 init 直接使用 decode 的返回值
  ;(decode as jest.Mock).mockResolvedValue(ITEMS)
  await init()
})

describe('wenku search', () => {
  it('动画化区分是/否', () => {
    expect(search({ anime: '是' }).list).toEqual([0])
    expect(search({ anime: '否' }).list).toEqual([1, 2])
  })

  it('未知动画化取值不命中任何条目', () => {
    expect(search({ anime: '全部' as never }).list).toEqual([])
  })

  it('分级区分限制/未知', () => {
    expect(search({ x: '限制' }).list).toEqual([0])
    expect(search({ x: '未知' }).list).toEqual([1, 2])
  })

  it('未知分级值不命中任何条目', () => {
    expect(search({ x: '全部' as never }).list).toEqual([])
  })
})
