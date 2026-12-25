/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:30:00
 *
 * 星之力日志抽屉常量
 */
import { _ } from '@stores'
import { ROW_AVATAR_SIZE, SPACE } from '../theme'

export const DRAWER_WIDTH = Math.min(_.r(264), _.window.width - SPACE.wide * 2)

export const DRAWER_DURATION = 160

export const STARS_LOG_ITEM_ESTIMATE_HEIGHT = ROW_AVATAR_SIZE + SPACE.row * 2

export const CHART_ITEM_WIDTH = 44
export const CHART_BAR_WIDTH = 6
export const CHART_BAR_HEIGHT = 44
export const CHART_AVATAR_SIZE = 32

/** 列表与图表渐隐遮罩 */
export const MASK_FADE_SIZE = SPACE.wide * 2 + SPACE.page
export const MASK_MIDDLE_ALPHA = 0.5
export const MASK_FADE_DISTANCE = 20

/** 用户名上移补偿 */
export const USER_TEXT_OFFSET_Y = 1
