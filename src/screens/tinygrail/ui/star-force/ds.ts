/*
 * @Author: czy0729
 * @Date: 2026-12-26 05:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 05:40:00
 *
 * 星之力图形路径与配色常量 (与 Stars 金色星芒同族)
 */

/** 主四角星芒 (中心 8.5, 13.5) */
export const MAIN_STAR_PATH = 'M8.5 4 L10.7 11.3 L17 13.5 L10.7 15.7 L8.5 23 L6.3 15.7 L0 13.5 L6.3 11.3 Z'

/** 右上副四角星芒 */
export const SIDE_STAR_PATH = 'M19 1 L20.1 4.4 L23.5 5.5 L20.1 6.6 L19 10 L17.9 6.6 L14.5 5.5 L17.9 4.4 Z'

/** 主星上半受光切面 */
export const STAR_FACET_PATH = 'M8.5 4 L10.7 11.3 L8.5 13.5 L6.3 11.3 Z'

export const STAR_FORCE_COLORS = {
  fill: '#f9bc4a',
  light: '#fff4bd',
  edgeLight: '#aa6823',
  edgeDark: '#ffcf7e'
} as const

export const DEFAULT_STAR_FORCE_SIZE = 12
