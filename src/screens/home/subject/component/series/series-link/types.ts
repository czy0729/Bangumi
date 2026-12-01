/*
 * @Author: czy0729
 * @Date: 2026-12-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 */
import type { SubjectId } from '@types'
import type { Relations } from '../types'

export type Props = {
  /** 系列条目 */
  subjectSeries: NonNullable<Relations['subjectSeries']>

  /** 条目 ID */
  subjectId: SubjectId

  /** 标题字号 */
  size?: number
}
