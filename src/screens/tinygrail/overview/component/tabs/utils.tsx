/*
 * @Author: czy0729
 * @Date: 2025-04-23 07:57:09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 */
import List from '../list'

import type { TabsKey } from '../../types'

export function renderItem(item: { key: TabsKey }) {
  return <List key={item.key} id={item.key} />
}
