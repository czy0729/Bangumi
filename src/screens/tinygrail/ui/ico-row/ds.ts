/*
 * @Author: czy0729
 * @Date: 2026-12-23 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:40:00
 *
 * ICO 榜单条目常量
 */
export const LABEL = { size: 11, lineHeight: 16 } as const
export const VALUE = { size: 14, lineHeight: 20, bold: true } as const
export const ELLIPSIS = { numberOfLines: 1 } as const

/** 进度条轨道高度 */
export const TRACK_HEIGHT = 4

/** 卡片升级目标区左右固定列宽 (保证两条进度条等长对齐) */
export const GOAL_COLUMN = {
  target: 68,
  gap: 68
} as const

/** 列表右侧进度区宽度 */
export const PROGRESS_WIDTH = {
  wide: 116,
  narrow: 104
} as const

/** 列表进度区整数上移量 (对齐左侧徽标视觉中心, 不用小数偏移) */
export const PROGRESS_SHIFT_Y = -2
