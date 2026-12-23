/*
 * @Author: czy0729
 * @Date: 2024-03-11 08:38:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 15:30:00
 */
import List from '../list'

import type { TabsKey } from '../../types'

export function renderItem(item: { key: TabsKey }) {
  return <List key={item.key} id={item.key} />
}
