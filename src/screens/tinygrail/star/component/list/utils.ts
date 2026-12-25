/*
 * @Author: czy0729
 * @Date: 2026-12-26 05:05:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 05:05:00
 */
import type { TinygrailItem } from '@types'

export function keyExtractor(item: TinygrailItem) {
  return String(item.id)
}
