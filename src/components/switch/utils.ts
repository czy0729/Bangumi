/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 */
import { logger } from '@utils/dev'

export function geometry(width?: number, height?: number, shape: 'capsule' | 'circle' = 'capsule') {
  const capsule = shape === 'capsule'
  const defaultWidth = capsule ? 56 : 52
  const defaultHeight = capsule ? 25 : 32
  width ??= defaultWidth
  height ??= defaultHeight
  if (!Number.isFinite(width) || !Number.isFinite(height) || height <= 4 || width <= height) {
    if (__DEV__) logger.warn('Switch', '尺寸无效，使用默认尺寸')
    width = defaultWidth
    height = defaultHeight
  }
  const thumbHeight = height - 4
  const extra = capsule ? Math.min(thumbHeight * (13 / 24), (width - height) / 2) : 0
  return {
    width,
    height,
    thumbHeight,
    thumbWidth: thumbHeight + extra,
    travel: width - height - extra
  }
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
