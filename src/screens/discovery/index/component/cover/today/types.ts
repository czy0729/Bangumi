/*
 * @Author: czy0729
 * @Date: 2025-10-20 15:50:30
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 12:00:00
 */
import type { TimelineItem } from '../../today/utils'

export type Props = Pick<TimelineItem, 'data' | 'label'> & {
  past: boolean
}
