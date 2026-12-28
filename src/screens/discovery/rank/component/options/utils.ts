/*
 * @Author: czy0729
 * @Date: 2026-12-28 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 22:00:00
 *
 * 折叠时为已选标签保留末位
 */
export function getVisibleIndexes(count: number, limit: number, selected: number) {
  const indexes = Array.from({ length: Math.min(count, limit) }, (_, index) => index)
  if (limit > 0 && selected >= limit && selected < count) indexes[limit - 1] = selected
  return indexes
}
