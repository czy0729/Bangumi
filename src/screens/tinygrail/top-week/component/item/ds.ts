/*
 * @Author: czy0729
 * @Date: 2026-12-25 09:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 13:00:00
 */
import { BADGE, SPACE } from '../../../ui/theme'

export const COVER_ASPECT = 4 / 3

export const COVER_MIN_WIDTH = 56

export const COVER_MAX_WIDTH = {
  lg: 128,
  md: 104,
  cell: 84
} as const

export const COVER_SIDE_GAP = {
  lg: 32,
  md: 24,
  cell: 16
} as const

export const ITEM_PADDING = SPACE.inline

export const NAME_ROW_HEIGHT = 22

export const STATUS_ROW_HEIGHT = 24

export const SHADE_MIN_HEIGHT = 30

export const SHADE_HEIGHT_RATIO = 0.3

export const SHADE_FONT_SIZE = {
  lg: 14,
  md: 12,
  sm: 11,
  xs: 11
} as const

/** 徽标区高度: 33% 小格预留两行, 其余单行 */
export const BADGE_AREA_HEIGHT = {
  lg: BADGE.lineHeight,
  md: BADGE.lineHeight,
  cell: BADGE.lineHeight * 2 + SPACE.inline
} as const

/** 封面以下信息区高度 (不含卡片内边距) */
export const INFO_BLOCK_HEIGHT = {
  lg: SPACE.inline + NAME_ROW_HEIGHT + SPACE.micro + BADGE_AREA_HEIGHT.lg + STATUS_ROW_HEIGHT,
  md: SPACE.inline + NAME_ROW_HEIGHT + SPACE.micro + BADGE_AREA_HEIGHT.md + STATUS_ROW_HEIGHT,
  cell: SPACE.inline + NAME_ROW_HEIGHT + SPACE.micro + BADGE_AREA_HEIGHT.cell + STATUS_ROW_HEIGHT
} as const