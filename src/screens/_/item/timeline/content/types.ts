/*
 * @Author: czy0729
 * @Date: 2026-12-14 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:00:00
 */
import type { ReactNode } from 'react'
import type { SubjectTypeCn } from '@types'
import type { Props as ItemTimelineProps } from '../types'

export type Props = Pick<
  ItemTimelineProps,
  | 'navigation'
  | 'image'
  | 'p1'
  | 'p2'
  | 'p3'
  | 'p4'
  | 'subject'
  | 'subjectId'
  | 'comment'
  | 'reply'
  | 'like'
  | 'index'
  | 'event'
  | 'style'
> & {
  /** 右侧封面与菜单 */
  children?: ReactNode

  /** 贴贴列表样式 */
  likesStyle?: ItemTimelineProps['style']

  /** 贴贴右侧遮罩样式 */
  rightMaskStyle?: ItemTimelineProps['style']

  /** 当前用户 Id */
  userId: string

  /** 头像地址 */
  avatarSrc: string

  /** 条目类型 */
  type: SubjectTypeCn

  /** 贴贴操作凭证 */
  formhash: string

  /** 懒加载纵向偏移 */
  y: number

  /** 条目内跳转 */
  onNavigate: (url: string, passParams?: object) => void
}
