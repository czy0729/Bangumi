/*
 * @Author: czy0729
 * @Date: 2022-06-17 11:24:39
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 08:05:00
 */
import type { CoverProps } from '@components'
import type { EventType, Id, SubjectTypeCn, WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  num?: number
  index: number
  id?: Id
  name?: string
  nameCn?: string
  sub?: string
  cover?: CoverProps['src']
  cdn?: boolean
  score?: string | number
  rank?: string | number
  typeCn?: SubjectTypeCn
  collection?: string

  /** @deprecated */
  userCollection?: string
  airtime?: string
  aid?: string | number
  wid?: string | number
  mid?: string | number
  isRectangle?: boolean
  hideScore?: boolean

  /** 高亮关键词 */
  highlight?: string

  /** 高亮整串未命中时是否按字匹配 */
  highlightSplit?: boolean
  offset?: number
  event?: EventType
}>
