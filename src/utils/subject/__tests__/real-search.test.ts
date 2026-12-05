/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 00:00:00
 *
 * 验证三次元条目的条件检索: 标签/地区/形式/年份/分级的命中口径、
 * max 截断、未知候选、缓存复用与随机排序绕过缓存
 */
jest.mock('@utils/thirdParty/protobuf', () => ({
  decode: jest.fn()
}))

jest.mock('../../cache', () => ({
  ensureRecordLimit: jest.fn()
}))

// utils barrel 会连带加载 reanimated (ESM), 这里只接被测模块用到的 getTimestamp
jest.mock('../../index', () => ({
  getTimestamp: () => 1000000
}))

import { decode } from '@utils/thirdParty/protobuf'
import { init, search } from '../real'
import { REAL_FORM, REAL_REGION, REAL_TAGS } from '../real/ds'

import type { Item } from '../real/types'

/** t 为标签下标数组, g / f 为 1-based 筛选下标, 「其他」按缺席编码 */
const ITEMS: Item[] = [
  { i: 1, t: [0], g: 1, f: 1, d: '2011-01-01', x: 0, s: 8, r: 10, l: 100 },
  { i: 2, t: [1], g: 2, f: 2, d: '2000-05-01', x: 1, s: 7, r: 20, l: 50 },
  { i: 3, t: [0, 1], d: '2020-03-01', x: 0, s: 9, r: 5, l: 200 },
  { i: 4, t: [], d: '1999-12-31', x: 0, s: 0, r: 0, l: 0 }
] as Item[]

beforeAll(async () => {
  ;(decode as jest.Mock).mockResolvedValue(ITEMS)
  await init()
})

describe('search', () => {
  it('无条件返回全部条目下标', () => {
    expect(search({}).list).toEqual([0, 1, 2, 3])
  })

  it('不同 max 不复用同一条缓存', () => {
    // 同 query 先按默认上限缓存, 再传更小的 max 时应按新上限截断
    expect(search({}).list).toHaveLength(4)
    expect(search({}, 2).list).toEqual([0, 1])
    expect(search({}, 0).list).toEqual([])
  })

  it('标签按命中下标筛选, 未收录标签不命中任何条目', () => {
    expect(search({ tag: REAL_TAGS[0] }).list).toEqual([0, 2])
    expect(search({ tag: '不存在的标签' }).list).toEqual([])
  })

  it('地区与形式用 1-based 下标匹配, 「其他」命中缺席值', () => {
    expect(search({ region: REAL_REGION[0] }).list).toEqual([0])
    expect(search({ region: '其他' }).list).toEqual([2, 3])
    expect(search({ form: REAL_FORM[1] }).list).toEqual([1])
    expect(search({ form: '其他' }).list).toEqual([2, 3])
  })

  it('「2000以前」只匹配 2000 及 1999 等四位年份, 不误匹配 2011', () => {
    expect(search({ year: '2000以前' }).list).toEqual([1, 3])
  })

  it('指定年份精确匹配', () => {
    expect(search({ year: '2011' }).list).toEqual([0])
    expect(search({ year: '1998' }).list).toEqual([])
  })

  it('分级筛选区分限制与全年龄', () => {
    expect(search({ x: '限制' }).list).toEqual([1])
    expect(search({ x: '未知' }).list).toEqual([0, 2, 3])
    expect(search({ x: '' }).list).toEqual([0, 1, 2, 3])
  })

  it('未知分级值不命中任何条目', () => {
    // 与 anime 同构: 三元落空不应退化成「命中全部」
    expect(search({ x: '全部' as never }).list).toEqual([])
  })

  it('同条件查询返回缓存引用', () => {
    const first = search({ region: REAL_REGION[0] })
    const second = search({ region: REAL_REGION[0] })

    expect(second).toBe(first)
  })

  it('随机排序每次都重新计算, 不复用缓存', () => {
    const first = search({ sort: '随机' })
    const second = search({ sort: '随机' })

    expect(second).not.toBe(first)
    expect(second.list).toHaveLength(4)
  })
})
