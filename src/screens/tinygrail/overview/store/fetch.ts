/*
 * @Author: czy0729
 * @Date: 2024-12-16 20:17:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 */
import { tinygrailStore } from '@stores'
import Computed from './computed'

import type { TabsKey } from '../types'

export default class Fetch extends Computed {
  fetchList = (key?: TabsKey) => {
    return tinygrailStore.fetchList(key || this.currentKey)
  }
}
