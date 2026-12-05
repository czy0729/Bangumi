/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 00:00:00
 *
 * 验证 18x 游戏检索: 中文标记与分级的未知取值不应落空成「命中全部」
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

import { get } from '../../thirdParty/protobuf'
import { init, search } from '../adv'

/** cn: 1 有中文标记, 0/缺席 无; x: 1 限制 */
const ITEMS = [{ id: 1, cn: 1, x: 1 }, { id: 2, cn: 0, x: 0 }, { id: 3 }]

beforeAll(async () => {
  ;(get as jest.Mock).mockReturnValue(ITEMS)
  await init()
})

describe('adv search', () => {
  it('中文标记区分有/无', () => {
    expect(search({ cn: '有' }).list).toEqual([0])
    expect(search({ cn: '无' }).list).toEqual([1, 2])
  })

  it('未知中文标记不命中任何条目', () => {
    expect(search({ cn: '全部' as never }).list).toEqual([])
  })

  it('分级区分限制/未知', () => {
    expect(search({ x: '限制' }).list).toEqual([0])
    expect(search({ x: '未知' }).list).toEqual([1, 2])
  })

  it('未知分级值不命中任何条目', () => {
    expect(search({ x: '全部' as never }).list).toEqual([])
  })
})
