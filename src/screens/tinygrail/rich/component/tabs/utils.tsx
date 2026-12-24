/*
 * @Author: czy0729
 * @Date: 2024-03-11 17:06:37
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 23:50:00
 */
import List from '../list'

export function renderItem(item: { key: string }) {
  return <List key={item.key} id={item.key} />
}
