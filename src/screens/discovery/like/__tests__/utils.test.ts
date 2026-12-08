/*
 * @Author: czy0729
 * @Date: 2026-12-08 23:55:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:05:00
 *
 * 推荐值计算与展示: 开关门控 / 排名档位 / 理由排序 / 年份匹配 / 天数差
 */
// 真实 protobuf 模块会顶层加载 expo-file-system, node 环境无原生实现
jest.mock('@utils/thirdParty/protobuf', () => ({
  decode: jest.fn()
}))

import { systemStore } from '@stores'
import { calc, dayDiff, getReasonsInfo, matchYearFromInfo } from '../utils'

import type { CollectionStatusValue } from '@types'
import type { CollectionsItem } from '../types'

const setting = (systemStore as unknown as { setting: Record<string, unknown> }).setting

/** 构造推荐条目 */
function makeItem(partial: Partial<CollectionsItem> = {}): CollectionsItem {
  return {
    id: 1,
    name: '',
    image: '',
    rank: 0,
    score: 0,
    rate: 0,
    ep: 0,
    type: '1',
    comment: 0,
    private: false,
    diff: 0,
    tags: [],
    rec: 0,
    ...partial
  }
}

beforeEach(() => {
  setting.likeRec = new Array(10).fill(true)
})

describe('calc', () => {
  it('开关全部关闭时所有理由为 0', () => {
    setting.likeRec = new Array(10).fill(false)

    const { reasons, rate } = calc(makeItem({ rank: 50, score: 9, rate: 9 }))

    expect(reasons).toEqual(new Array(10).fill(0))
    expect(rate).toBe(0)
  })

  it('额外分数按 2 倍计入推荐值', () => {
    setting.likeRec = new Array(10).fill(false)

    expect(calc(makeItem(), 1, 5).rate).toBe(10)
  })

  it.each([
    [100, 20],
    [1000, 10],
    [2000, 5],
    [3000, 0],
    [4500, -5],
    [5000, -10],
    [9999, -10]
  ])('排名 %s 的档位加分为 %s', (rank, expected) => {
    expect(calc(makeItem({ rank })).reasons[2]).toBe(expected)
  })

  it.each<[CollectionStatusValue, number]>([
    ['1', 10],
    ['3', 0],
    ['2', 0],
    ['4', -40],
    ['5', -80]
  ])('收藏状态 %s (想看 / 在看 / 看过 / 搁置 / 抛弃) 的加分为 %s', (type, expected) => {
    expect(calc(makeItem({ type })).reasons[1]).toBe(expected)
  })

  it('私密收藏、看过集数、长评、近期、标签、多次推荐分别计分', () => {
    const { reasons } = calc(
      makeItem({
        private: true,
        ep: 12,
        comment: 32,
        diff: 10,
        rec: 50
      }),
      1
    )

    expect(reasons[4]).toBe(10)
    expect(reasons[5]).toBe(10)
    expect(reasons[6]).toBe(15)
    expect(reasons[7]).toBe(10)
    expect(reasons[8]).toBe(10)
    expect(reasons[9]).toBe(4)
  })

  it('推荐值为各理由之和加额外分数', () => {
    const { rate } = calc(
      makeItem({
        rate: 9,
        type: '1',
        rank: 50,
        score: 8,
        ep: 12,
        comment: 32,
        private: true,
        diff: 10,
        rec: 50
      }),
      1,
      1
    )

    expect(rate).toBe(126)
  })
})

describe('getReasonsInfo', () => {
  it('过滤 0 值并按分值降序', () => {
    expect(getReasonsInfo([0, 10, -40], false)).toEqual(['收藏状态 ↑', '条目排名 ↓'])
  })

  it('箭头数量按档位递增, 负值固定一个 ↓', () => {
    expect(getReasonsInfo([80], false)).toEqual(['自己评分 ↑↑↑↑↑'])
    expect(getReasonsInfo([60], false)).toEqual(['自己评分 ↑↑↑↑'])
    expect(getReasonsInfo([40], false)).toEqual(['自己评分 ↑↑↑'])
    expect(getReasonsInfo([20], false)).toEqual(['自己评分 ↑↑'])
    expect(getReasonsInfo([1], false)).toEqual(['自己评分 ↑'])
    expect(getReasonsInfo([-80], false)).toEqual(['自己评分 ↓'])
  })
})

describe('matchYearFromInfo', () => {
  it('连载开始优先于发售日', () => {
    const info = '<li><span>连载开始: </span>2020年10月</li><li><span>发售日: </span>2019年3月</li>'

    expect(matchYearFromInfo(info)).toBe('2020')
  })

  it('没有连载开始时取发售日 / 放送开始', () => {
    expect(matchYearFromInfo('<li><span>发售日: </span>2019年3月</li>')).toBe('2019')
    expect(matchYearFromInfo('<li><span>放送开始: </span>2015年10月</li>')).toBe('2015')
  })

  it('无匹配或非字符串返回空串', () => {
    expect(matchYearFromInfo('<div>无信息</div>')).toBe('')
    expect(matchYearFromInfo('')).toBe('')
    expect(matchYearFromInfo(null as unknown as string)).toBe('')
  })
})

describe('dayDiff', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date(2026, 11, 8, 12))
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('按自然日向上取整', () => {
    expect(dayDiff('2026-12-08T12:00:00')).toBe(0)
    expect(dayDiff('2026-12-07T12:00:00')).toBe(1)
    expect(dayDiff('2026-11-08T12:00:00')).toBe(30)
  })

  it('未来时间取绝对值', () => {
    expect(dayDiff('2026-12-10T12:00:00')).toBe(2)
  })
})
