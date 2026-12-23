/*
 * @Author: czy0729
 * @Date: 2025-12-08 06:58:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 10:00:00
 *
 * 委托选项卡场景
 */
import List from '../list'

import type { TabsKeys } from '../../types'

export function renderItem(item: { key: TabsKeys }) {
  return <List key={item.key} id={item.key} />
}
