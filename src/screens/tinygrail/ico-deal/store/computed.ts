/*
 * @Author: czy0729
 * @Date: 2024-12-31 00:49:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 04:50:00
 */
import { computed } from 'mobx'
import { subjectStore, systemStore, tinygrailStore } from '@stores'
import State from './state'

import type { Id, TinygrailItem } from '@types'

export default class Computed extends State {
  @computed get short() {
    return systemStore.setting.xsbShort
  }

  @computed get monoId() {
    const { monoId = '' } = this.params
    return monoId.replace('character/', '') as Id
  }

  @computed get chara() {
    return tinygrailStore.characters(this.monoId)
  }

  @computed get assets() {
    return tinygrailStore.assets
  }

  @computed get initial() {
    return tinygrailStore.initial(this.chara.id || this.monoId)
  }

  /** 本人已注资金额, 从资产概览实时派生 */
  @computed get invested() {
    const hash = tinygrailStore.hash
    if (!hash) return 0

    const id = Number(this.chara.id) || 0
    const monoId = Number(this.monoId) || 0
    const { initials = [] } = tinygrailStore.charaAssets(hash) as { initials?: TinygrailItem[] }
    const find = initials.find(
      item => Number(item.id) === id || Number(item.monoId) === monoId || Number(item.id) === monoId
    )
    return Number(find?.state) || 0
  }

  @computed get mono() {
    return subjectStore.mono(`character/${this.chara.monoId || this.monoId}`)
  }

  @computed get hm() {
    return [`tinygrail/ico/deal/${this.monoId}`, 'TinygrailICODeal']
  }
}
