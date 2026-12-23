/*
 * @Author: czy0729
 * @Date: 2025-01-14 06:30:47
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 18:20:00
 */
import { tinygrailStore } from '@stores'
import { computedFn } from '@utils/computed-fn'
import { TABS } from '../ds'
import State from './state'

import type { Id } from '@types'
import type { TinygrailItem } from '@stores/tinygrail/types'
import type { TabsKey } from '../types'

export default class Computed extends State {
  list = computedFn((key: TabsKey = TABS[0]['key']) => {
    return tinygrailStore.list(key)
  })

  /** 本人在各 ICO 的注资额，按角色 Id 从资产数据实时关联 */
  invested = computedFn((id: Id) => {
    const hash = tinygrailStore.hash
    const target = Number(id)
    if (!hash || !target) return 0

    const { initials = [] } = tinygrailStore.charaAssets(hash) as { initials: TinygrailItem[] }
    const find = initials.find(item => Number(item.id) === target || Number(item.monoId) === target)
    return Number(find?.state) || 0
  })
}
