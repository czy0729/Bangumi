/*
 * @Author: czy0729
 * @Date: 2025-06-02 20:58:08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 10:00:00
 *
 * 番市首富列表工具
 */
import type { TinygrailWealthItem } from '@types'

export function keyExtractor(item: TinygrailWealthItem) {
  return String(item.userId)
}
