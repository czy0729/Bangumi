/*
 * @Author: czy0729
 * @Date: 2025-07-08 16:10:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 10:00:00
 *
 * 番市首富页面数据请求
 */
import { tinygrailStore } from '@stores'
import { info } from '@utils'
import Computed from './computed'

import type { TinygrailWealthSort } from '@types'

export default class Fetch extends Computed {
  /** 财富榜 */
  fetchWealth = async (sort: TinygrailWealthSort) => {
    const hadData = !!this.wealth(sort)._loaded
    this.setState({
      errors: {
        ...this.state.errors,
        [sort]: false
      }
    })
    try {
      const data = await tinygrailStore.fetchWealth(sort)
      if (!data?._loaded) {
        this.setState({
          errors: {
            ...this.state.errors,
            [sort]: true
          }
        })
        if (hadData) info('刷新失败')
      }
      return data ?? undefined
    } catch {
      this.setState({
        errors: {
          ...this.state.errors,
          [sort]: true
        }
      })
      if (hadData) info('刷新失败')
      return undefined
    }
  }

  /** 财富榜个人持仓明细 */
  fetchWealthLots = (kind: 'stocks' | 'temples', page: number = 1) => {
    return tinygrailStore.fetchWealthLots(kind, page)
  }
}
