/*
 * @Author: czy0729
 * @Date: 2026-08-12 07:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 02:10:00
 *
 * 面板位移与松手判定
 */
import { CLOSE_RATIO, OVERDRAG } from './ds'

/** 列表消耗到顶前的位移，上推时先还原面板 */
export function getSheetOffset(start: number, translation: number, scroll: number, height: number) {
  'worklet'
  const offset = start + translation - Math.max(0, scroll)
  return Math.min(height, Math.max(0, offset))
}

export function getHandleOffset(offset: number, height: number) {
  'worklet'
  return offset < 0 ? Math.max(-OVERDRAG, offset * 0.2) : Math.min(offset, height)
}

export function shouldCloseOnDragEnd(
  distance: number,
  velocity: number,
  height: number,
  success: boolean
) {
  'worklet'
  if (!success || distance <= 0 || velocity <= -500) return false
  return distance >= height * CLOSE_RATIO || (distance >= 20 && velocity >= 900)
}

export function getCloseDuration(remaining: number, height: number, velocity: number) {
  const duration = (240 * remaining) / (height + Math.max(0, velocity) * 0.12)
  return Math.min(240, Math.max(80, Math.round(duration)))
}

export function getSheetHeight(size: 'auto' | 'medium' | 'large', windowHeight: number) {
  const ratio = size === 'medium' ? 0.6 : 0.8
  return Math.max(0, Math.floor(windowHeight * ratio))
}

export function getAutoHeight(rawHeight: number, limit: number, inset: number) {
  if (!Number.isFinite(rawHeight) || rawHeight <= 0) return 0
  return Math.min(limit, Math.max(0, Math.floor(rawHeight - inset)))
}
