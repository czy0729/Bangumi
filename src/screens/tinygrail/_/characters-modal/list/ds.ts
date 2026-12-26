/*
 * @Author: czy0729
 * @Date: 2026-12-26 22:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 22:50:00
 */
import { SPACE } from '@tinygrail/ui'

import type { PickItem } from '../types'

export const GRID_COLUMNS = 2

export const ROW_PAGE_ROWS = 20

export const GRID_PAGE_ROWS = 10

export const GRID_INITIAL_ROWS = 6

export const GRID_BATCH_ROWS = 4

export const EMPTY_ITEMS: PickItem[] = []

/** 列表上下渐隐遮罩 */
export const MASK_FADE_SIZE = SPACE.wide * 2 + SPACE.page
export const MASK_MIDDLE_ALPHA = 0.5
export const MASK_FADE_DISTANCE = 20
