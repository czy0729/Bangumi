/*
 * @Author: czy0729
 * @Date: 2026-12-31 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 *
 * 关联设置高度缓动
 */
export function easeOutCubic(progress: number) {
  return 1 - Math.pow(1 - progress, 3)
}

export function easeInOutCubic(progress: number) {
  return progress < 0.5
    ? 4 * progress * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 3) / 2
}
