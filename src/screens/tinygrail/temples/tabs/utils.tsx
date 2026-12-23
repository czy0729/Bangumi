/*
 * @Author: czy0729
 * @Date: 2026-12-24
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24
 */
import List from '../list'

import type { TempleTabKey } from '../ds'

export function renderItem(item: { key: TempleTabKey }) {
  return <List key={item.key} tab={item.key} />
}
