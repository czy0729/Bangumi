/*
 * @Author: czy0729
 * @Date: 2025-07-08 16:13:18
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 16:30:00
 *
 * 番市首富页面 store
 */
import { tinygrailStore } from '@stores'
import { getTimestamp } from '@utils'
import { RICH_SORT } from '../ds'
import { wealthSort } from '../utils'
import Action from './action'
import { NAMESPACE } from './ds'

export default class ScreenTinygrailRich extends Action {
  init = async () => {
    const current = getTimestamp()
    const localState = await this.getStorage(NAMESPACE)
    if (localState.page > 2) localState.page = 0
    this.setState({
      ...localState,
      detail: null,
      rulesVisible: false,
      locatePending: false,
      locateTarget: '',
      errors: {}
    })

    const sort = wealthSort(this.key(this.state.page))
    const wealth = tinygrailStore.wealth(sort)
    const needFetch = !wealth._loaded || current - Number(wealth._loaded) > 60
    this.setState({
      _loaded: needFetch ? current : Number(wealth._loaded)
    })

    if (needFetch) this.fetchWealth(sort)

    const rich = tinygrailStore.rich(RICH_SORT)
    if (!rich._loaded || current - Number(rich._loaded) > 60) {
      tinygrailStore.fetchRich(RICH_SORT)
    }

    return true
  }
}
