/*
 * @Author: czy0729
 * @Date: 2026-12-31 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 *
 * 虚拟列表分批测量时可恢复的偏移
 */
export function getRestoreOffset(target: number, viewport: number, content: number) {
  if (target <= 0 || viewport <= 0 || content <= viewport) return undefined
  return Math.min(target, content - viewport)
}
