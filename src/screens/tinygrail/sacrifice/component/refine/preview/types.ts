/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 圣殿股息预览参数
 */
import type { Ctx } from '../../../types'

export type Props = Pick<Ctx['$'], 'rate' | 'rank' | 'stars'> & {
  /** 下方是否展示股息对比表 */
  hasEstimate: boolean

  /** 当前等级 */
  level: number

  /** 预览精炼等级 */
  refine: number

  /** 调整预览等级 */
  onChange: (refine: number) => void
}
