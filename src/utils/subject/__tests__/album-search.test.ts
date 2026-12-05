/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 00:00:00
 *
 * 验证画集检索: 类型 (1-based c) 与分面计数口径一致, 年份前缀与分级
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
import { facetCounts, init, search } from '../album'

/** c 为 1-based 类型下标 (bin 实际编码): 1 其他 / 2 文库 / 5 公式书, 缺失表示无 */
const ITEMS = [
  { i: 1, d: '2011-01-01', c: 1, x: 1 },
  { i: 2, d: '2020-01-01', c: 2 },
  { i: 3, d: '1999-01-01', c: 5 },
  { i: 4, d: '2024-01-01' }
]

beforeAll(async () => {
  ;(decode as jest.Mock).mockResolvedValue(ITEMS)
  await init()
})

describe('album search', () => {
  it('类型按 bin 的 1-based c 匹配', () => {
    expect(search({ cate: '其他' }).list).toEqual([0])
    expect(search({ cate: '文库' }).list).toEqual([1])
    expect(search({ cate: '公式书' }).list).toEqual([2])
    expect(search({ cate: '画集' }).list).toEqual([])
  })

  it('未收录类型不命中任何条目', () => {
    expect(search({ cate: '不存在' as never }).list).toEqual([])
  })

  it('年份前缀与「2000以前」', () => {
    expect(search({ year: '2020' }).list).toEqual([1])
    expect(search({ year: '2000以前' }).list).toEqual([2])
  })

  it('分级三态与未知值', () => {
    expect(search({ x: '限制' }).list).toEqual([0])
    expect(search({ x: '未知' }).list).toEqual([1, 2, 3])
    expect(search({ x: '全部' as never }).list).toEqual([])
  })

  it('分面计数的类型桶与 search 同口径', () => {
    const counts = facetCounts({})

    expect(counts.cate['其他']).toBe(1)
    expect(counts.cate['文库']).toBe(1)
    expect(counts.cate['公式书']).toBe(1)
    expect(counts.cate['画集']).toBe(0)
  })
})
