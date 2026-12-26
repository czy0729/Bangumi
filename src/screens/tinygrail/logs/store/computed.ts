/*
 * @Author: czy0729
 * @Date: 2025-04-20 16:21:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 20:00:00
 *
 * 资金日志派生数据
 */
import { computed } from 'mobx'
import { tinygrailStore } from '@stores'
import { HTMLDecode } from '@utils'
import { computedFn } from '@utils/computed-fn'
import State from './state'

import type { Id, MonoId } from '@types'

export default class Computed extends State {
  @computed get balance() {
    return tinygrailStore.balance
  }

  icons = computedFn((id: Id) => {
    return tinygrailStore.iconsCache(id as MonoId)
  })

  charaName = computedFn((id: Id) => {
    const name = tinygrailStore.characters(id).name
    return name ? HTMLDecode(name) : ''
  })
}
