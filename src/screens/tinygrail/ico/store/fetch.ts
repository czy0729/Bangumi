/*
 * @Author: czy0729
 * @Date: 2025-01-14 06:58:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:34:26
 */
import { tinygrailStore } from '@stores'
import Computed from './computed'

import type { TabsKey } from '../types'

export default class Fetch extends Computed {
  fetchList = (key: TabsKey) => {
    return tinygrailStore.fetchList(key)
  }
}
