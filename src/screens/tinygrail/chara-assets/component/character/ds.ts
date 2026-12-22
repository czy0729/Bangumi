/*
 * @Author: czy0729
 * @Date: 2026-12-22 09:23:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 09:23:21
 *
 * 人物名册条目常量
 */
import { rc } from '@utils/dev'
import { COMPONENT as PARENT } from '../../ds'

export const COMPONENT = rc(PARENT, 'Character')

/** 方形头像边长 */
export const AVATAR_SIZE = 48

/** 次行徽标与股息的文字参数 */
export const CAPTION = {
  size: 11,
  lineHeight: 13,
  numberOfLines: 1,
  adjustsFontSizeToFit: true
} as const

/** 窄屏阈值 */
export const NARROW_WIDTH = 375

/** 星级行最大宽度 */
export const STARS_MAX_WIDTH = {
  wide: 60,
  narrow: 40
} as const

/** 批量选择勾选标记色 (浅色, 深色) */
export const CHECK_COLOR = ['#ffffff', '#391e33'] as const
