/*
 * @Author: czy0729
 * @Date: 2025-04-20 16:34:37
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 21:30:00
 */
import { tinygrailStore } from '@stores'
import { getTimestamp } from '@utils'
import Action from './action'
import { NAMESPACE, TABS_VERSION, normalizePage } from './ds'

import type { STATE } from './ds'

export default class ScreenTinygrailLogs extends Action {
  init = async () => {
    const { _loaded } = this.state
    const current = getTimestamp()
    const needFetch =
      !tinygrailStore.balance._loaded || !_loaded || current - Number(_loaded) > 60
    const storage = (await this.getStorage(NAMESPACE)) as Partial<typeof STATE> | null

    this.setState({
      ...storage,
      page: normalizePage(storage?.page, storage?.tabsVersion),
      tabsVersion: TABS_VERSION,
      _error: false,
      _loaded: needFetch ? current : _loaded
    })
    if (storage && storage.tabsVersion !== TABS_VERSION) this.save()
    if (needFetch) this.fetchBalance()

    return true
  }
}
