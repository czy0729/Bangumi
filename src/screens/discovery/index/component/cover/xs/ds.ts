/*
 * @Author: czy0729
 * @Date: 2022-09-10 07:02:29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-16 22:21:53
 */
import { rc } from '@utils/dev'
import { COMPONENT as PARENT } from '../ds'

import type { Navigation, SubjectId, SubjectTypeCn, UserId } from '@types'

export const COMPONENT = rc(PARENT, 'Xs')

export const COMPONENT_MAIN = rc(COMPONENT)

/** 文字遮罩 / 无图兜底渐变高度 (沿用历史值) */
export const SCRIM_HEIGHT = 64

export const DEFAULT_PROPS = {
  navigation: {} as Navigation,
  imageWidth: 0 as number,
  avatarRound: false as boolean,
  hiRes: false as boolean,
  title: '' as SubjectTypeCn,
  avatar: '' as string,
  subjectId: 0 as SubjectId,
  cover: '' as string,
  cn: '' as string,
  jp: '' as string,
  name: '' as string,
  userId: '' as UserId,
  userName: '' as string
}
