/*
 * @Author: czy0729
 * @Date: 2025-04-20 16:26:05
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 21:30:00
 *
 * 资金日志数据请求
 */
import { tinygrailStore } from '@stores'
import Computed from './computed'

import type { Id } from '@types'

export default class Fetch extends Computed {
  inflightNames = new Set<number>()

  fetchBalance = async (refresh = true) => {
    if (refresh) this.setState({ _error: false })
    try {
      const result = await tinygrailStore.fetchBalance(refresh)
      if (refresh && !result?._loaded) this.setState({ _error: true })
      return result
    } catch {
      if (refresh) this.setState({ _error: true })
      return tinygrailStore.balance
    }
  }

  fetchCharacterNames = async (ids: Id[]) => {
    const pending: number[] = []
    ids.forEach(id => {
      const num = Number(id)
      if (!num || this.inflightNames.has(num) || tinygrailStore.characters(num).name) return

      this.inflightNames.add(num)
      pending.push(num)
    })
    if (!pending.length) return

    try {
      await tinygrailStore.fetchCharactersList(pending)
    } finally {
      pending.forEach(id => this.inflightNames.delete(id))
    }
  }
}
