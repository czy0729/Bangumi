/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 13:00:00
 *
 * 名次水印尺寸与字体
 */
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