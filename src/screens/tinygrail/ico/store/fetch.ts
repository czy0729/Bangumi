/*
 * @Author: czy0729
 * @Date: 2025-01-14 06:58:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 18:20:00
 */
import { tinygrailStore } from '@stores'
import { getTimestamp } from '@utils'
import { M1 } from '@constants'
import Computed from './computed'

import type { TabsKey } from '../types'

export default class Fetch extends Computed {
  fetchList = (key: TabsKey) => {
    return tinygrailStore.fetchList(key)
  }

  fetchInvested = async (refresh: boolean = false) => {
    if (!tinygrailStore.hash) await tinygrailStore.init('hash')
    const hash = tinygrailStore.hash
    if (!hash) return

    const { _loaded } = tinygrailStore.charaAssets(hash) as { _loaded?: number }
    if (!refresh && _loaded && getTimestamp() - Number(_loaded) < M1) return

    return tinygrailStore.fetchCharaAssets(hash)
  }
}
