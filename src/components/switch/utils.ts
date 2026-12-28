/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 */
import { logger } from '@utils/dev'

export function geometry(width: number = 52, height: number = 32) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || height <= 4 || width <= height) {
    if (__DEV__) logger.warn('Switch', '尺寸无效，使用默认尺寸')
    width = 52
    height = 32
  }
  return { width, height, thumb: height - 4, travel: width - height }
}

export function gestureAxis(dx: number, dy: number) {
  const x = Math.abs(dx)
  const y = Math.abs(dy)
  if (Math.max(x, y) < 6) return 'tap'
  return y >= x ? 'vertical' : 'horizontal'
}

export function dragProgress(checked: boolean, dx: number, travel: number, rtl: boolean) {
  return Math.min(1, Math.max(0, Number(checked) + (rtl ? -dx : dx) / travel))
}

export function dragTarget(progress: number, initial: boolean) {
  return progress === 0.5 ? initial : progress > 0.5
}
