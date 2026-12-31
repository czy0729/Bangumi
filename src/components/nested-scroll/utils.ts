/*
 * @Author: czy0729
 * @Date: 2026-12-31 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 *
 * 原生头部折叠进度
 */
export function getCollapseProgress(y: number, height: number, stickyHeight: number) {
  'worklet'
  if (height <= 0) return 0
  const range = height - stickyHeight
  // 原生吸顶高度按整像素取整，布局和事件以 dp 返回。
  if (range <= 0 || y >= range - 0.5) return 1
  return Math.max(0, y / range)
}
