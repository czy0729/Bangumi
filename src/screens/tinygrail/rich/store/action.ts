/*
 * @Author: czy0729
 * @Date: 2025-07-08 16:12:09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 10:00:00
 *
 * 番市首富页面交互动作
 */
import { t } from '@utils/fetch'
import { wealthSort } from '../utils'
import Fetch from './fetch'

import type { TinygrailWealthFunds, TinygrailWealthItem } from '@types'
import type { WealthMetric } from '../utils'

export default class Action extends Fetch {
  onChange = (page: number) => {
    if (page === this.state.page) return

    this.setState({
      page
    })
    this.tabChangeCallback(page)
    this.save()

    t('番市首富.标签页切换', {
      page
    })
  }

  tabChangeCallback = (page: number) => {
    const sort = wealthSort(this.key(page))
    if (!this.wealth(sort)._loaded) this.fetchWealth(sort)
  }

  openDetail = (
    item: TinygrailWealthItem,
    mode: WealthMetric,
    updated: string,
    funds: TinygrailWealthFunds | null
  ) => {
    this.setState({
      detail: {
        item,
        mode,
        updated,
        funds,
        rules: false
      },
      rulesVisible: false
    })
  }

  closeDetail = () => {
    this.setState({
      detail: null
    })
  }

  showDetailRules = () => {
    const { detail } = this.state
    if (!detail) return

    this.setState({
      detail: {
        ...detail,
        rules: true
      }
    })
  }

  backDetail = () => {
    const { detail } = this.state
    if (!detail) return

    this.setState({
      detail: {
        ...detail,
        rules: false
      }
    })
  }

  locate = () => {
    this.setState({
      locatePending: true,
      locateTarget: this.key(this.state.page)
    })
  }

  consumeLocate = () => {
    if (!this.state.locatePending) return
    this.setState({
      locatePending: false,
      locateTarget: ''
    })
  }

  showRules = () => {
    this.setState({
      rulesVisible: true
    })
  }

  closeRules = () => {
    this.setState({
      rulesVisible: false
    })
  }

  reloadWealth = (mode: WealthMetric) => {
    this.closeDetail()
    this.fetchWealth(wealthSort(mode === 'dividend' ? 'dividend' : 'assets'))
  }
}
