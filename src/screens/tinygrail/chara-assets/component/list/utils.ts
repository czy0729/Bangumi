/*
 * @Author: czy0729
 * @Date: 2024-02-12 18:16:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 09:23:21
 */
import type { TinygrailItem } from '@stores/tinygrail/types'

export function characterKey(item: TinygrailItem, index: number) {
  return String(item.id ?? item.monoId ?? `row-${index}`)
}

export function keyExtractor(item: any, index: number) {
  return item.name ? `${item.name}${item.rank}` : String(item?.id || index)
}
