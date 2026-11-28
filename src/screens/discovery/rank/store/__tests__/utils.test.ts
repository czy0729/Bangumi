/*
 * @Author: czy0729
 * @Date: 2026-11-28 20:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-28 21:00:00
 *
 * 验证排行榜列表数据门控与敏感过滤:
 * 真实数据未返回时才回退到云快照占位, 已返回时永远以真实数据为准 (避免数据二次跳变);
 * 快照占位按阅读者自己的限制口径过滤, 与数据到齐后的列表一致
 */
jest.mock('@stores', () => ({
  _: { window: { height: 667 } }
}))

const mockX18 = jest.fn((_id: any, title?: string) => !!title && title.includes('敏感'))

jest.mock('@utils', () => ({
  x18: (id: any, title?: string) => mockX18(id, title)
}))

// @constants barrel 存在循环依赖 (constants → html → @utils → @constants),
// jest 下 export-star 会丢成员, 这里只提供 ds 需要的常量
jest.mock('@constants', () => ({
  DATA_AIRTIME: ['全部'],
  DATA_ANIME_AREA: ['全部'],
  DATA_ANIME_TAG: ['全部'],
  DATA_ANIME_TARGET: ['全部'],
  DATA_CLASSIFICATION: ['全部'],
  DATA_MONTH: ['全部'],
  DATA_SOURCE: ['全部'],
  DATA_THEME: ['全部'],
  MODEL_SUBJECT_TYPE: { getLabel: (value: any) => (value === '动画' ? 'anime' : value) },
  MODEL_TAG_ORDERBY: { getValue: (value: any) => value }
}))

import { EMPTY_RANK } from '../ds'
import { filterNSFW, pickRankList } from '../utils'

import type { ComputedRank } from '../../types'

beforeEach(() => {
  mockX18.mockClear()
})

/** 构造真实数据 */
function makeRank() {
  return {
    list: [
      { id: 1, collected: false },
      { id: 2, collected: true }
    ],
    pagination: { page: 1, pageTotal: 1 },
    _loaded: 1000
  } as unknown as ComputedRank
}

describe('filterNSFW', () => {
  it('过滤命中敏感规则的条目并计数', () => {
    const { list, _filter } = filterNSFW([
      { id: '/subject/1', nameCn: '普通番' },
      { id: '/subject/2', nameCn: '敏感番' },
      { id: '/subject/3', name: 'Normal' }
    ])

    expect(list).toEqual([
      { id: '/subject/1', nameCn: '普通番' },
      { id: '/subject/3', name: 'Normal' }
    ])
    expect(_filter).toBe(1)
  })

  it('无命中时原样返回且计数为 0', () => {
    const list = [{ id: '/subject/1', nameCn: '普通番' }]

    expect(filterNSFW(list)).toEqual({ list, _filter: 0 })
  })
})

describe('pickRankList', () => {
  it('真实数据未返回且无快照 → 空壳占位', () => {
    expect(pickRankList({ _loaded: 0 } as ComputedRank, undefined, true)).toBe(EMPTY_RANK)
  })

  it('真实数据未返回 → 回退到云快照占位', () => {
    const ota = { list: [{ id: 1 }], _loaded: 999 } as any
    const rank = { _loaded: 0 } as ComputedRank

    expect(pickRankList(rank, ota, true)).toBe(ota)
  })

  it('真实数据已返回 → 永远以真实数据为准 (快照不再参与渲染)', () => {
    const ota = { list: [{ id: 3 }], _loaded: 999 } as any
    const rank = makeRank()

    expect(pickRankList(rank, ota, true)).toBe(rank)
  })

  it('显示已收藏条目时原样返回', () => {
    const rank = makeRank()

    expect(pickRankList(rank, undefined, true)).toBe(rank)
  })

  it('过滤已收藏条目时保留分页与加载标记', () => {
    const rank = makeRank()
    const result = pickRankList(rank, undefined, false)

    expect(result.list).toEqual([{ id: 1, collected: false }])
    expect(result.pagination).toEqual({ page: 1, pageTotal: 1 })
    expect(result._loaded).toBe(1000)
    // 不修改原数据
    expect(rank.list.length).toBe(2)
  })

  it('isLimit 用户: 快照按阅读者口径过滤, 与数据到齐后的列表一致', () => {
    const ota = {
      list: [
        { id: '/subject/1', nameCn: '普通番' },
        { id: '/subject/2', nameCn: '敏感番' }
      ],
      _loaded: 999,
      ts: 888
    } as any
    const rank = { _loaded: 0 } as ComputedRank

    const result = pickRankList(rank, ota, true, true)

    expect(result.list).toEqual([{ id: '/subject/1', nameCn: '普通番' }])
    expect(result._filter).toBe(1)
    expect(result._loaded).toBe(999)
    // 不修改原快照
    expect(ota.list.length).toBe(2)
  })

  it('非受限用户: 快照原样占位', () => {
    const ota = { list: [{ id: '/subject/2', nameCn: '敏感番' }], _loaded: 999 } as any
    const rank = { _loaded: 0 } as ComputedRank

    expect(pickRankList(rank, ota, true, false)).toBe(ota)
  })

  it('isLimit 用户整页命中敏感过滤 → 如实回退空壳, 不假装有占位数据', () => {
    const ota = {
      list: [{ id: '/subject/2', nameCn: '敏感番' }],
      _loaded: 999
    } as any
    const rank = { _loaded: 0 } as ComputedRank

    expect(pickRankList(rank, ota, true, true)).toBe(EMPTY_RANK)
  })
})
