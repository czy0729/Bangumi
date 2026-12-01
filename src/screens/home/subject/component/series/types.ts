/*
 * @Author: czy0729
 * @Date: 2026-09-28 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 *
 * 系列条目 (前传 / 续集 / 动画化 等)
 */
import type { RELATION_KEYS } from './ds'
import type { Ctx } from '../../types'

export type Props = {
  /** 标题字号 */
  size: number
}

/** 系列关系条目 */
export type Relations = Partial<{
  [K in (typeof RELATION_KEYS)[number] | 'subjectSeries']: Ctx['$'][K]
}>
