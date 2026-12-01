/*
 * @Author: czy0729
 * @Date: 2026-12-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 */
import type { systemStore } from '@stores'
import type { Relations } from '../types'

/** 条目数量由调用方保证, 最多 2 条 */
export type Props = Pick<
  Relations,
  'subjectPrev' | 'subjectAfter' | 'subjectAnime' | 'subjectDiff' | 'subjectBook'
> & {
  /** 关系展示模式 */
  showRelation?: typeof systemStore.setting.showRelation
}
