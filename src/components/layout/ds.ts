/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 容器驱动布局的断点、留白与内容宽度 token
 */

export const BREAKPOINT_MEDIUM = 600
export const BREAKPOINT_EXPANDED = 900

export const LAYOUT_GUTTER = {
  compact: 16,
  medium: 24,
  expanded: 32
} as const

export const CONTAINER_MAX_WIDTH = {
  default: {
    compact: Infinity,
    medium: 600,
    expanded: 720
  },
  reading: {
    compact: Infinity,
    medium: 560,
    expanded: 640
  },
  list: {
    compact: Infinity,
    medium: 640,
    expanded: 760
  },
  grid: {
    compact: Infinity,
    medium: 720,
    expanded: 960
  },
  full: {
    compact: Infinity,
    medium: Infinity,
    expanded: Infinity
  }
} as const

export const GRID_GAP = 12
export const GRID_MIN_ITEM_WIDTH = 120

export const SPLIT_BREAKPOINT = 720
export const SPLIT_LEFT_WIDTH = 360
export const SPLIT_MIN_RIGHT_WIDTH = 320
export const SPLIT_DIVIDER_WIDTH = 1
