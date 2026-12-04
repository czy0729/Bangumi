/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 01:02:48
 *
 * 验证分面计数: 年份/区间/别名桶函数, 以及条件计数的 AND 语义、未知候选、零值补齐与缓存
 */
import {
  createAliasBuckets,
  createFacetCounter,
  createRangeBuckets,
  createYearBucket,
  FACET_ALL
} from '../facet'

describe('createYearBucket', () => {
  const bucketOf = createYearBucket(['2000以前', '2010', '2020'])

  it('「2000以前」覆盖 1000-2000', () => {
    expect(bucketOf('1999-05-01')).toBe(0)
    expect(bucketOf('2000-01-01')).toBe(0)
  })

  it('年份精确匹配候选', () => {
    expect(bucketOf('2010-06-01')).toBe(1)
    expect(bucketOf('2020')).toBe(2)
  })

  it('未收录年份与无效值返回 -1', () => {
    expect(bucketOf('2011-01-01')).toBe(-1)
    expect(bucketOf('999')).toBe(-1)
    expect(bucketOf('')).toBe(-1)
    expect(bucketOf(undefined)).toBe(-1)
  })

  it('没有「2000以前」候选时早期年份返回 -1', () => {
    expect(createYearBucket(['2010'])('1990-01-01')).toBe(-1)
  })
})

describe('createRangeBuckets', () => {
  const bucketsOf = createRangeBuckets(['0-10', '10-20', '20以上'], {
    '0-10': [0, 10],
    '10-20': [10, 20],
    '20以上': [20, 0]
  })

  it('区间为闭区间, 边界值同时命中相邻档位', () => {
    expect(bucketsOf(10)).toEqual([0, 1])
  })

  it('上限为 0 视为无上限', () => {
    expect(bucketsOf(25)).toEqual([2])
  })

  it('无值返回空数组', () => {
    expect(bucketsOf(undefined)).toEqual([])
    // 现状: 0 被视为无数据, 不会命中 0-10 档
    expect(bucketsOf(0)).toEqual([])
  })
})

describe('createAliasBuckets', () => {
  const bucketsOf = createAliasBuckets(['A', 'B', 'C'], [['A', 'B']])

  it('别名同组共享候选下标', () => {
    expect(bucketsOf([0])).toEqual([0, 1])
    expect(bucketsOf([1])).toEqual([0, 1])
  })

  it('非别名候选只命中自身', () => {
    expect(bucketsOf([2])).toEqual([2])
  })

  it('多值去重后按出现顺序返回', () => {
    expect(bucketsOf([0, 1])).toEqual([0, 1])
  })

  it('无值返回空数组', () => {
    expect(bucketsOf(undefined)).toEqual([])
    expect(bucketsOf([])).toEqual([])
  })
})

describe('createFacetCounter', () => {
  type Item = { y: number; tags: number[] }

  let data: Item[]
  const yearBucket = createYearBucket(['2000以前', '2010', '2020', '2030'])
  const counter = createFacetCounter<Item>(
    () => data,
    [
      {
        key: 'year',
        values: ['2000以前', '2010', '2020', '2030'],
        bucketsOf: item => yearBucket(`${item.y}`)
      },
      {
        key: 'tag',
        values: ['T0', 'T1'],
        bucketsOf: item => item.tags
      }
    ]
  )

  beforeEach(() => {
    data = [
      { y: 2010, tags: [0] },
      { y: 2010, tags: [1] },
      { y: 2020, tags: [0, 1] },
      { y: 1999, tags: [] }
    ]
  })

  it('无条件时统计各维度全量, 并给零命中候选补 0', () => {
    const result = counter.counts(undefined)

    expect(result.year).toEqual({
      [FACET_ALL]: 4,
      '2000以前': 1,
      '2010': 2,
      '2020': 1,
      '2030': 0
    })
    expect(result.tag).toEqual({ [FACET_ALL]: 4, T0: 2, T1: 2 })
  })

  it('维度之间是 AND 关系, 自身维度不自我限制', () => {
    const result = counter.counts({ year: '2010' })

    // 该维度自身不参与筛选 (分面语义), 其它条件为空时统计全量
    expect(result.year[FACET_ALL]).toBe(4)
    expect(result.year['2010']).toBe(2)
    expect(result.tag).toEqual({ [FACET_ALL]: 2, T0: 1, T1: 1 })
  })

  it('多值维度要求同时包含全部选中项', () => {
    expect(counter.counts({ tag: 'T0' }).year[FACET_ALL]).toBe(2)
    expect(counter.counts({ tag: ['T0', 'T1'] }).year[FACET_ALL]).toBe(1)
  })

  it('数组候选取并集', () => {
    expect(counter.counts({ year: ['2010', '2020'] }).tag[FACET_ALL]).toBe(3)
  })

  it('未知候选不可能命中, 空数组视为不限制', () => {
    expect(counter.counts({ year: '2099' }).tag[FACET_ALL]).toBe(0)
    expect(counter.counts({ year: [] }).tag[FACET_ALL]).toBe(4)
  })

  it('同指纹重复查询返回缓存引用', () => {
    const first = counter.counts({ year: '2010' })
    const second = counter.counts({ year: '2010' })

    expect(second).toBe(first)
  })

  it('数据为空时返回 null', () => {
    data = []

    expect(counter.counts(undefined)).toBeNull()
  })

  it('数据等长替换后索引与缓存失效', () => {
    data = [
      { y: 2010, tags: [0] },
      { y: 2020, tags: [1] }
    ]
    counter.counts(undefined)

    // 长度不变但内容是另一批数据 (如重新 decode 得到等长新数组)
    data = [
      { y: 2020, tags: [0] },
      { y: 2020, tags: [1] }
    ]
    const result = counter.counts(undefined)

    // 数据引用变化即重建索引并清缓存, 等长替换也能拿到新数据
    expect(result.year['2020']).toBe(2)
  })

  it('单值维度的 __all__ 恒等于各候选计数之和', () => {
    const singleCounter = createFacetCounter<Item>(
      () => data,
      [
        {
          key: 'year',
          values: ['2000以前', '2010', '2020', '2030'],
          bucketsOf: item => yearBucket(`${item.y}`)
        }
      ]
    )

    for (const query of [undefined, { year: '2010' }, { year: ['2010', '2020'] }]) {
      const { year } = singleCounter.counts(query)
      const sum = Object.keys(year)
        .filter(key => key !== FACET_ALL)
        .reduce((total, key) => total + year[key], 0)

      expect(sum).toBe(year[FACET_ALL])
    }
  })

  it('查询顺序不影响结果 (缓存互不污染)', () => {
    const first = counter.counts({ year: '2010' })
    counter.counts({ year: '2020' })
    const again = counter.counts({ year: '2010' })

    expect(again).toBe(first)
    expect(again.tag[FACET_ALL]).toBe(2)
  })

  it('数据长度变化后重建索引, 结果跟随新数据', () => {
    counter.counts(undefined)
    data = [{ y: 2020, tags: [1] }]

    const result = counter.counts(undefined)
    expect(result.year[FACET_ALL]).toBe(1)
    expect(result.year['2020']).toBe(1)
    expect(result.tag).toEqual({ [FACET_ALL]: 1, T0: 0, T1: 1 })
  })
})
