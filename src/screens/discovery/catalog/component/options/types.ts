/*
 * @Author: czy0729
 * @Date: 2026-12-28 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 23:00:00
 *
 * 目录关键字选项
 */
import type { Ctx } from '../../types'

export type Props = Pick<Ctx, '$'> & {
  /** 关键字与目录数量，自定义关键字无计数 */
  item: readonly [string, number?]
  /** 选中状态 */
  active: boolean
  /** 网格列宽 */
  width: number
}
