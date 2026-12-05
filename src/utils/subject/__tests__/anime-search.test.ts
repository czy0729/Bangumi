/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 00:00:00
 *
 * 验证番剧条目的条件检索: max 上限（filter 分支）、缓存键含 max、地区与年份口径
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
import { init, search } from '../anime'

import type { CompressedItem } from '../anime/types'

/** 线上数据 st 只有 1/2/缺席 (23037 条实测), x 只有 1/缺席 */
const ITEMS = [
  { id: 1, ar: 'jp', b: '2011-04-01', st: 1, e: '24', x: 1, s: 8, r: 10, l: 100 },
  { id: 2, ar: 'cn', b: '2000-05-01', st: 2, e: '12', s: 7, r: 20, l: 50 },
  { id: 3, b: '2020-03-01', st: 0, e: '1', s: 9, r: 5, l: 200 },
  { id: 4, ar: 'ot', b: '1999-12-31', s: 0, r: 0, l: 0 }
] as unknown as CompressedItem[]

beforeAll(async () => {
  ;(get as jest.Mock).mockReturnValue(ITEMS)
  await init()
})

describe('anime search', () => {
  it('无条件返回全部条目下标', () => {
    expect(search({}).list).toEqual([0, 1, 2, 3])
  })

  it('max 通过 filter 截断, 与 slice 分支口径一致', () => {
    expect(search({}, 2).list).toEqual([0, 1])
    expect(search({}, 0).list).toEqual([])
  })

  it('不同 max 不复用同一条缓存', () => {
    expect(search({}).list).toHaveLength(4)
    expect(search({}, 1).list).toEqual([0])
  })

  it('地区缺省按日本处理', () => {
    expect(search({ area: '日本' }).list).toEqual([0, 2])
    expect(search({ area: '中国' }).list).toEqual([1])
    expect(search({ area: '欧美' }).list).toEqual([3])
  })

  it('「2000以前」只匹配 2000 与四位数早年', () => {
    expect(search({ year: '2000以前' }).list).toEqual([1, 3])
  })

  it('未知状态值不命中任何状态筛选', () => {
    // item3 的 st = 0 既非 undefined/1/2, 不应因判定落空而出现在结果里
    expect(search({ status: '连载' }).list).toEqual([0])
    expect(search({ status: '未播放' }).list).toEqual([1])
  })

  it('状态筛选: 缺省按完结, 1/2 分别对应连载/未播放', () => {
    expect(search({ status: '完结' }).list).toEqual([3])
  })

  it('分级三态: 限制 / 未知 / 空串', () => {
    expect(search({ x: '限制' }).list).toEqual([0])
    expect(search({ x: '未知' }).list).toEqual([1, 2, 3])
    expect(search({ x: '' }).list).toEqual([0, 1, 2, 3])
  })

  it('未知分级值不命中任何条目', () => {
    // 与 status 同构: 落空不应退化成「命中全部」
    expect(search({ x: '全部' as never }).list).toEqual([])
  })

  it('季筛选按年份+月份匹配, 未知季不命中', () => {
    expect(search({ begin: '1月' }).list).toEqual([2])
    expect(search({ begin: '4月' }).list).toEqual([0, 1])
    expect(search({ begin: '10月' }).list).toEqual([3])
    expect(search({ begin: '2月' as never }).list).toEqual([])
  })

  it('未收录的标签/类型/制作方文案静默不命中', () => {
    expect(search({ tags: ['不存在的标签'] as never }).list).toEqual([])
    expect(search({ meta: ['不存在的类型'] as never }).list).toEqual([])
    expect(search({ official: ['不存在的制作方'] as never }).list).toEqual([])
  })

  it('随机排序每次重算, 不复用缓存', () => {
    const first = search({ sort: '随机' })
    const second = search({ sort: '随机' })

    expect(second).not.toBe(first)
  })

  it('ep 区间按数值比较', () => {
    expect(search({ ep: '2-13话' }).list).toEqual([1])
    expect(search({ ep: '14-26话' }).list).toEqual([0])
    expect(search({ ep: '1话' }).list).toEqual([2])
  })

  it('指定年份精确匹配', () => {
    expect(search({ year: '2011' }).list).toEqual([0])
    expect(search({ year: '1998' }).list).toEqual([])
  })
})
