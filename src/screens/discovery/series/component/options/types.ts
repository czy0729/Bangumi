/*
 * @Author: czy0729
 * @Date: 2026-12-28 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 23:00:00
 *
 * 年份选项
 */
import type { Ctx } from '../../types'

export type Props = Pick<Ctx, '$'> & {
  /** 年份文案 */
  title: string
  /** 选中状态 */
  active: boolean
  /** 网格列宽 */
  width: number
}
