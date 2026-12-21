/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 小圣杯 UI 共用图形路径
 */

/** 四角星 */
export const STAR_PATH = 'M6 0 8 4 12 6 8 8 6 12 4 8 0 6 4 4Z'

export const STAR_FACET_PATH = 'M6 6V0L4 4Z M6 6H12L8 4Z M6 6V12L8 8Z M6 6H0L4 8Z'

/** 进度条玻璃切面 */
export const BAR = {
  left: 'M0 2L2 0V4Z',
  leftFacet: 'M0 2L2 0V2Z',
  bodyFacet: 'M0 0H100L86 1.5 14 1.5 0 2Z M86 1.5L100 2V4Z',
  rightFacet: 'M0 2H2L0 4Z',
  right: 'M0 0 2 2 0 4Z'
} as const
