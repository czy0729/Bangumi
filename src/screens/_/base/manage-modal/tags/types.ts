/*
 * @Author: czy0729
 * @Date: 2025-10-21 16:19:44
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-10-21 16:25:34
 */
import type { SubjectId, SubjectType } from '@types'

/** 标签行数据: 用户标签只有名字, 条目标签带次数 */
export type TagEntry = {
  name: string
  count?: string
}

export type Props = {
  subjectId: SubjectId
  tags: string
  type: SubjectType
  fetching: boolean
  showTags: boolean
  showUserTags: boolean
  onFetchTags: () => void
  onToggleTag: (name: string) => void
  onToggleTagsRecent: () => void
  onToggleTagsUser: () => void
}
