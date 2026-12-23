/*
 * @Author: czy0729
 * @Date: 2019-08-25 19:40:56
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 */
import { computed, observable } from 'mobx'
import { tinygrailStore } from '@stores'
import { HTMLDecode } from '@utils'
import { t } from '@utils/fetch'
import store from '@utils/store'
import { STATE, TABS } from './ds'

import type { TempleTabKey } from './ds'
import type { TempleGridItem } from './types'

type RawTempleItem = {
  id?: number | string
  monoId?: number | string
  avatar?: string
  userId?: string
  cover?: string
  name?: string
  nickname?: string
  userName?: string
  level?: number
  refine?: number
  assets?: number
  sacrifices?: number
}

function toRawList(data: { list?: unknown }): RawTempleItem[] {
  return Array.isArray(data.list) ? (data.list as RawTempleItem[]) : []
}

export default class ScreenTinygrailTemples extends store<typeof STATE> {
  state = observable(STATE)

  init = () => {
    const key = TABS[this.state.page]?.key || TABS[0].key
    if (!this.getTabList(key)._loaded) this.fetchTab(key)
  }

  onChange = (page: number) => {
    if (page === this.state.page) return
    const tab = TABS[page]
    if (!tab) return
    t('T最近圣殿', { action: '切换标签', page })
    this.setState({ page })
    if (!this.getTabList(tab.key)._loaded) this.fetchTab(tab.key)
  }

  fetchTab = (key: TempleTabKey, refresh: boolean = true) => {
    return key === 'refine'
      ? tinygrailStore.fetchRefineTemple()
      : tinygrailStore.fetchTempleLast(refresh)
  }

  getTabList = (key: TempleTabKey) => {
    return key === 'refine' ? this.refineTemple : this.templeLast
  }

  // -------------------- get --------------------
  /** 精炼排行 */
  @computed get refineTemple() {
    return tinygrailStore.refine_temple
  }

  /** 精炼排行网格数据 */
  @computed get refineList(): TempleGridItem[] {
    return toRawList(this.refineTemple).map(item => ({
      key: `${item.monoId || ''}|${item.userId || ''}`,
      characterId: String(item.monoId || ''),
      cover: item.cover || '',
      name: HTMLDecode(item.name || ''),
      ownerName: HTMLDecode(item.userName || item.userId || ''),
      ownerUserId: item.userId,
      level: item.level,
      refine: item.refine,
      assets: item.assets ?? 0,
      sacrifices: item.sacrifices ?? 0,
      showRank: true
    }))
  }

  /** 最近圣殿 */
  @computed get templeLast() {
    return tinygrailStore.templeLast
  }

  /** 最近圣殿网格数据 */
  @computed get templeLastList(): TempleGridItem[] {
    return toRawList(this.templeLast).map(item => ({
      key: `${item.id || ''}|${item.userId || ''}`,
      characterId: String(item.id || ''),
      cover: item.cover || '',
      name: HTMLDecode(item.name || ''),
      ownerName: HTMLDecode(item.nickname || item.userId || ''),
      ownerUserId: item.userId,
      avatar: item.avatar,
      level: item.level,
      assets: item.assets ?? 0,
      sacrifices: item.sacrifices ?? 0,
      showRank: false
    }))
  }
}
