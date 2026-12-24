/*
 * @Author: czy0729
 * @Date: 2024-10-24 20:17:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-03 20:38:17
 */
import { computed } from 'mobx'
import { tinygrailStore } from '@stores'
import { getTimestamp } from '@utils'
import { computedFn } from '@utils/computed-fn'
import { FROZEN_OBJECT, LIST_EMPTY } from '@constants'
import { levelList, sortList } from '@tinygrail/_/utils'
import State from './state'

import type { Id, ListEmpty, TinygrailItem, TinygrailMyCharaAssets } from '@types'

export default class Computed extends State {
  /** 用户 ID */
  @computed get userId() {
    return this.params.userId
  }

  /** 资产概览 */
  @computed get myCharaAssets(): TinygrailMyCharaAssets {
    // 我的持仓页面支持自己和他人公用, 当有用户 ID 时, 为显示他人持仓页面
    if (this.userId) {
      // 构造跟自己持仓一样的数据结构
      const { characters, initials } = tinygrailStore.charaAssets(this.userId)
      const _loaded = getTimestamp()
      return {
        chara: {
          list: characters,
          pagination: {
            page: 1,
            pageTotal: 1
          },
          _loaded
        },
        ico: {
          list: initials,
          pagination: {
            page: 1,
            pageTotal: 1
          },
          _loaded
        },
        _loaded
      }
    }

    return {
      ...tinygrailStore.myCharaAssets,
      chara: tinygrailStore.myCharaAssets.chara
    }
  }

  /** 角色原始数据 */
  @computed get originalChara(): ListEmpty<TinygrailItem> {
    return this.myCharaAssets.chara
  }

  /** 圣殿原始数据 */
  @computed get originalTemple(): ListEmpty<TinygrailItem> {
    return tinygrailStore.temple(this.userId)
  }

  /** 圣殿 */
  @computed get temple(): ListEmpty<TinygrailItem> {
    const { templeLevel, templeSort, direction } = this.state

    // 如果不需要筛选和排序，直接返回原始数据
    if (!templeLevel && !templeSort) return this.originalTemple

    let list = this.originalTemple.list
    if (templeLevel) list = levelList(templeLevel, list)
    if (templeSort) list = sortList(templeSort, direction, list)

    // 只有当列表被修改时才创建新对象
    return list === this.originalTemple.list
      ? this.originalTemple
      : {
          ...this.originalTemple,
          list
        }
  }

  /** 角色列表 (等级筛选、排序) */
  @computed get charaList(): ListEmpty<TinygrailItem> {
    if (!this.originalChara.list?.length) return LIST_EMPTY as ListEmpty<TinygrailItem>

    const { sort, level, direction } = this.state

    // 如果不需要筛选和排序，直接返回原始数据
    if (!level && !sort) return this.originalChara

    let list = this.originalChara.list
    if (level) list = levelList(level, list)
    if (sort) list = sortList(sort, direction, list)

    // 只有当列表被修改时才创建新对象
    return list === this.originalChara.list
      ? this.originalChara
      : {
          ...this.originalChara,
          list
        }
  }

  /** 角色列表等级映射 */
  @computed get levelMap() {
    const { list } = this.originalChara
    if (!list?.length) return FROZEN_OBJECT

    return list.reduce((acc, { level }) => {
      acc[level] = (acc[level] || 0) + 1
      return acc
    }, {})
  }

  /** 圣殿角色列表等级映射 */
  @computed get templeLevelMap() {
    return this.originalTemple.list.reduce((acc, item) => {
      const level = item.cLevel || item.level
      acc[level] = (acc[level] || 0) + 1
      return acc
    }, {})
  }

  /** 角色列表持股数映射 */
  @computed get amountMap() {
    const { list } = this.originalChara
    if (!list?.length) return FROZEN_OBJECT

    return Object.fromEntries(list.map(item => [item.id, item.state]))
  }

  amount = computedFn((id: Id) => {
    if (id in this.amountMap) return this.amountMap[id]
    return 0
  })

  /** 人物和圣殿合组合总览列表 */
  @computed get mergeList(): ListEmpty<TinygrailItem> {
    const { chara } = this.myCharaAssets
    if (!chara._loaded || !this.originalTemple._loaded) return LIST_EMPTY as ListEmpty<TinygrailItem>

    const map: Record<Id, TinygrailItem> = {}

    // 初始化角色数据
    chara.list.forEach(item => {
      map[item.id] = Object.assign({}, item)
    })

    // 合并圣殿数据
    this.originalTemple.list.forEach(item => {
      const existing = map[item.id]
      const chara = existing || tinygrailStore.characters(item.id)
      map[item.id] = existing
        ? Object.assign(existing, {
            assets: item.assets,
            rank: item.rank,
            refine: item.refine,
            sacrifices: Math.max(item.sacrifices || 0, chara.sacrifices || 0),
            userStarForces: item.userStarForces
          })
        : Object.assign({}, chara, {
            assets: item.assets,
            cLevel: chara.level,
            icon: item.cover,
            id: item.id,
            level: item.level,
            monoId: item.id,
            name: item.name,
            rank: item.rank || chara.rank,
            rate: item.rate || chara.rate,
            refine: item.refine,
            sacrifices: Math.max(item.sacrifices || 0, chara.sacrifices || 0),
            starForces: item.starForces,
            stars: item.stars || chara.stars,
            userStarForces: item.userStarForces
          })
    })

    const { sort, level, direction } = this.state
    let list = Object.values(map)
    if (level) list = levelList(level, list)
    if (sort) list = sortList(sort, direction, list)

    return {
      list,
      pagination: {
        page: 1,
        pageTotal: 1
      },
      _loaded: getTimestamp()
    }
  }

  /** ICO 用户 */
  @computed get mpiUsers() {
    return Object.fromEntries(tinygrailStore.list('mpi').list.map(item => [item.id, item.users]))
  }
}
