/*
 * @Author: czy0729
 * @Date: 2026-12-28 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 折叠时为已选标签保留末位
 */
export function getVisibleIndexes(count: number, limit: number, selected: number, pinned: number = -1) {
  const indexes = Array.from({ length: Math.min(count, limit) }, (_, index) => index)
  if (!limit || count <= limit) return indexes

  // 已选项优先，已提交项只替换未选中的末位。
  if (selected >= limit && selected < count) indexes[limit - 1] = selected
  if (pinned >= 0 && pinned < count && !indexes.includes(pinned)) {
    const slot = indexes[limit - 1] === selected ? limit - 2 : limit - 1
    if (slot >= 0) indexes[slot] = pinned
  }
  return indexes
}
