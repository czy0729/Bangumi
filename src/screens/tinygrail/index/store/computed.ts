/*
 * @Author: czy0729
 * @Date: 2024-12-29 11:12:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-02-07 07:56:57
 */
import { computed } from 'mobx'
import { systemStore, tinygrailStore, userStore } from '@stores'
import { computedFn } from '@utils/computed-fn'
import State from './state'

import type { TinygrailStateListKey } from '@types'

export default class Computed extends State {
  @computed get short() {
    return systemStore.setting.xsbShort
  }

  @computed get userCookie() {
    return userStore.userCookie
  }

  @computed get userInfo() {
    return userStore.userInfo
  }

  @computed get hash() {
    return tinygrailStore.hash
  }

  @computed get assets() {
    return tinygrailStore.assets
  }

  @computed get charaAssets() {
    return tinygrailStore.charaAssets(this.hash)
  }

  @computed get total() {
    return this.assets.assets
  }

  list = computedFn((key: TinygrailStateListKey = 'bid') => {
    return tinygrailStore.list(key)
  })
}
