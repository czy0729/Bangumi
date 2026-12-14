/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 */
import { getAdaptiveFontSize, getVisualLength } from '@utils'

/** 标题字号 (按视觉长度动态: ≥12 → 9, ≥8 → 10, ≥6 → 11, 其余 12) */
export function getTitleSize(name: string = '') {
  return getAdaptiveFontSize(getVisualLength(name), [
    [12, 9],
    [8, 10],
    [6, 11],
    [0, 12]
  ])
}
