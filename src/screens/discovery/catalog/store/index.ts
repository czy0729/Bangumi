/*
 * @Author: czy0729
 * @Date: 2020-01-02 16:52:10
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-11 12:00:00
 *
 * 页面初始化与卸载
 */
import { get } from '@utils/thirdParty/protobuf'
import Action from './action'
import { EXCLUDE_STATE, NAMESPACE, RESET_STATE } from './ds'

import type { STATE } from './ds'

export default class ScreenCatalog extends Action {
  init = async () => {
    const storageData = await this.getStorageOnce<typeof STATE, typeof EXCLUDE_STATE>(NAMESPACE)
    this.setState({
      ...storageData,
      ...EXCLUDE_STATE,
      loadedCatalog: !!get('catalog')?.length,
      _loaded: true
    })

    const { _keyword } = this.params
    if (_keyword) {
      this.setState({
        type: 'advance'
      })
      this.onFilterChange('filterKey', _keyword)
      return
    }

    return this.fetchCatalog()
  }

  unmount = () => {
    this.flushOptions(false)
    this.setState(RESET_STATE)
  }
}
