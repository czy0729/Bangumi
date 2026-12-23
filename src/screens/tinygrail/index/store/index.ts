/*
 * @Author: czy0729
 * @Date: 2019-03-22 08:49:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-04-13 19:33:07
 */
import { systemStore, tinygrailStore } from '@stores'
import { getTimestamp } from '@utils'
import { queue } from '@utils/fetch'
import { DEV } from '@constants'
import Action from './action'
import { EXCLUDE_STATE, NAMESPACE } from './ds'

export default class ScreenTinygrail extends Action {
  init = async () => {
    this.setState({
      ...(await this.getStorage(NAMESPACE)),
      ...EXCLUDE_STATE,
      _loaded: getTimestamp()
    })

    try {
      // 没有资产就自动授权，授权成功后由 doAuth 加载账号数据
      const { _loaded } = await tinygrailStore.fetchAssets()
      const authorized = !_loaded && !DEV ? await this.doAuth() : false
      if (!authorized) await this.loadAccount()
    } finally {
      this.setState({ checkingAccount: false })
    }

    await queue([systemStore.fetchAdvance, this.calculateChange, this.fetchCount])

    return true
  }
}
