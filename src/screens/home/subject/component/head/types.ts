/*
 * @Author: czy0729
 * @Date: 2025-09-22 18:22:27
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 */
import type { Ctx, HandleBlockRef } from '../../types'

export type Props = {
  onBlockRef: HandleBlockRef
}

/** 标题排版计算入参 */
export type TitleMetricsOptions = Pick<
  Ctx['$'],
  'cn' | 'jp' | 'release' | 'titleLabel' | 'subjectPrev' | 'subjectAfter' | 'subjectSeries'
> & {
  /** 是否显示关联条目 */
  showRelation: boolean
  /** 是否音乐条目 */
  isMusic: boolean
}
