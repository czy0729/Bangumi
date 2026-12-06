/*
 * @Author: czy0729
 * @Date: 2025-01-14 16:39:37
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:33:34
 */
import { tinygrailStore } from '@stores'
import { queue } from '@utils'
import Computed from './computed'

import type { TabsKeys } from '../types'

export default class Fetch extends Computed {
  fetchList = (key?: TabsKeys) => {
    if (key === 'bid') return tinygrailStore.fetchBid()
    if (key === 'asks') return tinygrailStore.fetchAsks()
    return queue([() => tinygrailStore.fetchAuction(), () => tinygrailStore.fetchTopWeek()])
  }
}
