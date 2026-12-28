/*
 * @Author: czy0729
 * @Date: 2026-11-27 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-27 00:00:00
 *
 * 首页列表快照: 刷新期间返回同一份快照, 空表不写快照, key 随用户与收藏批次变化
 *
 * 父类链 (Air) 含装饰器, 直接替换为空类
 */
jest.mock('../computed/air', () => ({ __esModule: true, default: class {} }))
jest.mock('../utils', () => ({
  getSubjectFilterName: () => '',
  matchFilter: () => true,
  sortByIds: (list: unknown[]) => list
}))
jest.mock('@stores', () => ({
  _: { window: { height: 667 } },
  calendarStore: { onAir: {}, onAirLocal: () => ({}), onAirUser: () => ({}) },
  systemStore: { setting: { homeTabs: [], showGame: false } },
  userStore: { collection: { list: [] }, isLimit: false }
}))

import { autorun, observable, runInAction } from 'mobx'
import List from '../computed/list'

/** 构造被测实例: 真实 List + 桩掉外部依赖 */
function createContext() {
  const $: any = new List()

  $.state = { progress: { fetching: true } }
  $.userId = 'u1'
  $.collection = { list: [], _loaded: 100 }
  $.games = { list: [], _loaded: 100 }
  $.computeCollection = jest.fn(() => ({
    list: [{ subject_id: 1 }],
    pagination: { page: 1, pageTotal: 1 },
    _loaded: 100
  }))

  return $
}

/** 空列表数据 */
function emptyCollection() {
  return {
    list: [],
    pagination: { page: 1, pageTotal: 1 },
    _loaded: 100
  }
}

beforeEach(() => {
  new List().clearListSnapshots()
})

describe('currentCollection 快照', () => {
  it('刷新期间条目集合未变时返回同一份快照', () => {
    const $ = createContext()
    const first = $.currentCollection('动画')

    // 模拟刷新队列过程中收藏被替换
    $.computeCollection.mockReturnValue(emptyCollection())

    expect($.currentCollection('动画')).toBe(first)
    expect(first.list).toHaveLength(1)
  })

  it('刷新期间新增在看立即可见，同一批条目的进度更新仍复用快照', () => {
    const $ = createContext()
    $.collection = observable({ list: [{ subject_id: 1 }], _loaded: 100 })
    $.computeCollection.mockImplementation(() => ({ list: [...$.collection.list] }))
    const seen: number[][] = []
    const dispose = autorun(() => {
      const data = $.currentCollection('动画')
      seen.push(data.list.map(item => item.subject_id))
    })
    runInAction(() => {
      $.collection.list = [{ subject_id: 2 }, { subject_id: 1 }]
    })
    runInAction(() => {
      $.collection.list = [{ subject_id: 2, ep_status: 1 }, { subject_id: 1 }]
    })
    dispose()
    expect(seen).toEqual([[1], [2, 1]])
    expect($.computeCollection).toHaveBeenCalledTimes(2)
  })

  it('同批次各 Tab 独立复用，增删后恢复原集合也不再命中历史快照', () => {
    const $ = createContext()
    $.collection.list = [{ subject_id: 1 }]
    const anime = $.currentCollection('动画')
    const all = $.currentCollection('全部')
    expect(all).not.toBe(anime)
    expect($.currentCollection('动画')).toBe(anime)
    expect($.currentCollection('全部')).toBe(all)

    $.collection.list = [{ subject_id: 2 }, { subject_id: 1 }]
    expect($.currentCollection('动画')).not.toBe(anime)
    $.collection.list = [{ subject_id: 1 }]
    expect($.currentCollection('动画')).not.toBe(anime)
    expect($.currentCollection('全部')).not.toBe(all)
  })

  it('收藏清空后重新加入同一条目不复用清空前的快照', () => {
    const $ = createContext()
    $.collection.list = [{ subject_id: 1, ep_status: 1 }]
    $.computeCollection.mockImplementation(() => ({ list: $.collection.list }))
    expect($.currentCollection('动画').list[0].ep_status).toBe(1)
    $.collection.list = []
    expect($.currentCollection('动画').list).toHaveLength(0)
    $.collection.list = [{ subject_id: 1, ep_status: 3 }]
    expect($.currentCollection('动画').list[0].ep_status).toBe(3)
  })

  it('空表不写快照', () => {
    const $ = createContext()
    $.computeCollection.mockReturnValue(emptyCollection())

    expect($.currentCollection('动画').list).toHaveLength(0)
    expect($.currentCollection('动画').list).toHaveLength(0)

    // 没有快照命中, 每次都重新计算
    expect($.computeCollection).toHaveBeenCalledTimes(2)
  })

  it('换用户或换收藏批次后不命中旧快照', () => {
    const $ = createContext()
    const first = $.currentCollection('动画')

    $.collection = { list: [], _loaded: 200 }
    expect($.currentCollection('动画')).not.toBe(first)

    $.userId = 'u2'
    expect($.currentCollection('动画')).not.toBe(first)
  })

  it('清理后重新计算', () => {
    const $ = createContext()
    const first = $.currentCollection('动画')
    $.clearListSnapshots()

    expect($.currentCollection('动画')).not.toBe(first)
  })

  it('非刷新期间不写快照', () => {
    const $ = createContext()
    $.state.progress.fetching = false

    const first = $.currentCollection('动画')
    expect($.currentCollection('动画')).not.toBe(first)
    expect($.computeCollection).toHaveBeenCalledTimes(2)
  })

  it('刷新结束并清理快照后列表回到真实收藏', () => {
    const $ = createContext()
    $.state = observable({ progress: { fetching: true } })

    const seen: { list: unknown[] }[] = []
    const dispose = autorun(() => seen.push($.currentCollection('动画')))

    // 刷新中: 列表来自快照
    expect(seen[seen.length - 1].list).toHaveLength(1)

    // 刷新队列结束: 进度复位 + 清理快照
    $.computeCollection.mockReturnValue(emptyCollection())
    $.state.progress.fetching = false
    $.clearListSnapshots()

    // 观察者收到重算结果, 不再是刷新期间的快照
    expect(seen[seen.length - 1].list).toHaveLength(0)
    dispose()
  })

  it('刷新未结束但快照被清理时, 也直接拿真实收藏', () => {
    const $ = createContext()
    const snapshot = $.currentCollection('动画')

    $.computeCollection.mockReturnValue(emptyCollection())
    $.clearListSnapshots()

    // fetching 仍为 true, 快照 miss 后不再返回旧列表
    expect($.currentCollection('动画')).not.toBe(snapshot)
    expect($.currentCollection('动画').list).toHaveLength(0)
  })
})
