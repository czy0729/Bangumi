/*
 * @Author: czy0729
 * @Date: 2022-06-17 20:17:39
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 缺省 props 用模块级常量, 缺省值引用稳定, 不击穿子组件的 props 比较
 */
import { _ } from '@stores'
import { rc } from '@utils/dev'
import { COMPONENT as PARENT } from '../ds'

import type { TopicId } from '@types'

export const COMPONENT = rc(PARENT, 'ItemTimeline')

export const ITEM_TIMELINE_HEIGHT = 112

export const AVATAR_WIDTH = 40

export const AVATAR_COVER_WIDTH = _.r(40)

export const HIDDEN_DS = ['1天不看TA', '3天不看TA', '7天不看TA', '重置'] as const

export const LIKES_OFFSETS = {
  x: 46
} as const

export const EMPTY_AVATAR = {
  src: '',
  url: ''
}

export const EMPTY_P1 = {
  text: '',
  url: ''
}

export const EMPTY_P2 = {
  text: ''
}

export const EMPTY_P3 = {
  text: [] as string[],
  url: [] as string[]
}

export const EMPTY_P4 = {
  text: ''
}

export const EMPTY_REPLY = {
  count: '',
  url: '',
  content: ''
}

export const EMPTY_LIKE = {
  mainId: '' as TopicId,
  relatedId: '',
  type: 0
}
