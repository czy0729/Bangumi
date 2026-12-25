/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 13:00:00
 *
 * 名次水印尺寸与字体
 */
import { RAINBOW } from '@tinygrail/ui'

export const RANK_MARK = {
  minWidth: 32,

  /** 距卡片右缘 */
  right: 2,

  /** 第 4 名起右移 4 像素避让封面 */
  rightShifted: -2,

  letterSpacing: -2,

  fontSize: {
    lg: 46,
    md: 38,
    sm: 28,
    xs: 28
  }
} as const

export const GRADIENT_END = { x: 1, y: 1 } as const

/** 彩虹水印窄高, 渐变偏纵向铺满字形 */
export const GRADIENT_END_RAINBOW = { x: 0.25, y: 1 } as const

/** 彩虹水印取色: 浅蓝 / 粉 / 浅黄 / 青 */
export const RAINBOW_MARK = [RAINBOW[0], RAINBOW[3], RAINBOW[4], RAINBOW[5]] as const
