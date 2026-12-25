/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 13:00:00
 *
 * 名次水印类型
 */
import type { ItemSize } from '../utils'

export type Props = {
  /** 名次 */
  rank: number

  /** 档位 */
  size: ItemSize
}