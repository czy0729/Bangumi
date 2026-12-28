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
  feedback: jest.fn(),
  updateVisibleBottom: jest.fn(),
  x18: (id: any, title?: string) => mockX18(id, title)
}))
jest.mock('@utils/dom', () => ({}))
jest.mock('@utils/fetch', () => ({ t: jest.fn() }))
jest.mock('../fetch', () => class {})

// @constants barrel 存在循环依赖 (constants → html → @utils → @constants),
// jest 下 export-star 会丢成员, 这里只提供 ds 需要的常量
jest.mock('@constants', () => ({
  SUBJECT_TYPE: [],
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

import Action from '../action'
import { DEFAULT_FILTERS, EMPTY_RANK, STATE } from '../ds'
import ScreenRank from '../index'
import {
  filterNSFW,
  getPendingOptions,
  hasFilterChanges,
  hasRankFilters,
  pickRankList
} from '../utils'

import type { ComputedRank } from '../../types'

describe('排行榜设置', () => {
  it('反复点选只在收起时查询最终条件，恢复原值不查询', () => {
    jest.useFakeTimers()
    try {
      const store = new Action()
      store.state = { ...STATE, showOptions: true }
      store.setState = jest.fn(patch => Object.assign(store.state, patch))
      store.refresh = jest.fn()
      store.setOptions({ filter: 'tv' })
      store.scheduleOptions(store.pendingOptions.get())
      jest.advanceTimersByTime(1000)
      store.setOptions({ source: '原创', pagination: false })
      store.scheduleOptions(store.pendingOptions.get())
      jest.advanceTimersByTime(1000)
      expect(store.refresh).not.toHaveBeenCalled()
      store.onCloseOptions()
      expect(store.state).toMatchObject({ filter: 'tv', source: '原创', pagination: false })
      expect(store.refresh).toHaveBeenCalledTimes(1)
      expect(store.refresh).toHaveBeenCalledWith(true)
      store.onOpenOptions()
      store.setOptions({ filter: 'web' })
      store.setOptions({ filter: 'tv' })
      store.onCloseOptions()
      expect(store.refresh).toHaveBeenCalledTimes(1)
    } finally {
      jest.useRealTimers()
    }
  })

  it('合并多项筛选，撤销最后一项后不再刷新', () => {
    const first = getPendingOptions(STATE, null, { filter: 'tv' })
    const next = getPendingOptions(STATE, first, { source: '原创' })
    expect(next).toEqual({ filter: 'tv', source: '原创' })
    expect(getPendingOptions(STATE, next, { filter: 'tv' })).toBe(next)
    expect(hasRankFilters(STATE, next)).toBe(true)
    expect(getPendingOptions(STATE, next, DEFAULT_FILTERS)).toBeNull()
  })

  it('布局与开关先提交，筛选与加载方式留到收起时查询', () => {
    jest.useFakeTimers()
    try {
      const store = new Action()
      store.state = { ...STATE, showOptions: true }
      store.setState = jest.fn(patch => Object.assign(store.state, patch))
      store.refresh = jest.fn()
      store.save = jest.fn()
      store.setOptions({ list: false, pagination: false, filter: 'tv' })
      store.scheduleOptions(store.pendingOptions.get())
      jest.advanceTimersByTime(40)
      expect(store.state).toMatchObject({ list: false, pagination: true, filter: '' })
      expect(store.save).toHaveBeenCalledTimes(1)
      expect(store.refresh).not.toHaveBeenCalled()
      expect(store.pendingOptions.get()).toEqual({ pagination: false, filter: 'tv' })
      store.onCloseOptions()
      expect(store.state).toMatchObject({ pagination: false, filter: 'tv', showOptions: false })
      expect(store.refresh).toHaveBeenCalledTimes(1)
      expect(store.refresh).toHaveBeenCalledWith(true)
    } finally {
      jest.useRealTimers()
    }
  })

  it('初始化丢弃已移除的旧版持久化字段', async () => {
    const store = new ScreenRank()
    store.params = {} as any
    store.getStorageOnce = jest.fn(async () => ({
      expand: true,
      list: false
    })) as unknown as typeof store.getStorageOnce
    store.setState = jest.fn()
    store.fetchRank = jest.fn(async () => {}) as unknown as typeof store.fetchRank
    await store.init()
    const patch = (store.setState as jest.Mock).mock.calls[0][0]
    expect(patch.list).toBe(false)
    expect('expand' in patch).toBe(false)
    expect(patch._loaded).toBe(true)
  })

  it('重置已有筛选保留布局，空分类值仍需刷新', () => {
    const state = { ...STATE, filter: 'tv' as const }
    const next = getPendingOptions(state, { list: false, tag: '喜剧' }, DEFAULT_FILTERS)
    expect(next).toEqual({ list: false, filter: '' })
    expect(hasRankFilters(state, next)).toBe(false)
    expect(hasFilterChanges(next)).toBe(true)
    expect(hasFilterChanges({ list: false, fixed: false })).toBe(false)
  })
})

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
