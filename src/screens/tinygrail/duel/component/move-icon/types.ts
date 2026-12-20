/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 招式图标参数
 */

export type Props = {
  /** 招式（0出售 / 1融资 / 2充能 / 其他保留） */
  move: number

  /** 尺寸 */
  size?: number

  /** 颜色，默认按招式取色 */
  color?: string
}
