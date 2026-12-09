/*
 * @Author: czy0729
 * @Date: 2022-06-14 23:11:33
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-20 05:40:55
 */
import { _ } from '@stores'
import { rc } from '@utils/dev'
import { EVENT, FROZEN_FN } from '@constants'
import { COMPONENT as PARENT } from '../ds'

import type { BlogId, Id, RakuenNewFloorStyleCn, TopicId } from '@types'
import type { LikesUsers } from '../../base/likes/types'
import type { Props } from './types'

export const COMPONENT = rc(PARENT, 'ItemPost')

export const ITEM_POST_HEIGHT = 90

/**
 * 被屏蔽楼层的占位
 * - 0 高度会被高度缓存丢弃, 退化为 ITEM_POST_HEIGHT 估算, 跳转楼层会偏移
 * - 1px 既能被缓存记录, 视觉上又不可见
 */
export const BLOCKED_PLACEHOLDER_STYLE = { height: 1 } as const

const AVATAR_WIDTH = 32

export const IMAGES_MAX_WIDTH = _.window.width - 2 * _.wind - AVATAR_WIDTH - _.sm

export const IMAGES_MAX_WIDTH_SUB = _.window.width - 2 * _.wind - 2 * AVATAR_WIDTH - 2 * _.sm

export const EXPAND_NUMS = 3

export const REG_MARK = /mark|mrak|cy|码|马|眼/i

export const DEFAULT_PROPS = {
  inViewY: 0 as number,
  index: 0 as number,
  contentStyle: {} as Props['contentStyle'],
  extraStyle: {} as Props['contentStyle'],
  topicId: '' as TopicId | BlogId,
  authorId: '' as Props['authorId'],
  avatar: '' as Props['avatar'],
  erase: '' as Props['erase'],
  floor: '' as Props['floor'],
  directFloor: false as boolean,
  id: 0 as Props['id'],
  isAuthor: false as boolean,
  isExpand: false as boolean,
  isFriend: false as boolean,
  isJump: false as boolean,
  isNew: false as boolean,
  matchLink: false as Props['matchLink'],
  msg: '' as string,
  postId: '' as Props['postId'],
  readedTime: '' as string,
  replySub: '' as Props['replySub'],
  expandNums: undefined as number | undefined,
  sub: [] as Props['sub'],
  time: '' as Props['time'],
  translate: '' as string,
  url: '' as string,
  userId: '' as Props['userId'],
  userName: '' as Props['userName'],
  userSign: '' as Props['userSign'],
  formhash: '' as string,
  likeType: '' as string,
  newFloorStyle: '角标' as RakuenNewFloorStyleCn,
  event: EVENT as Props['event'],
  onJumpTo: FROZEN_FN,
  onLikesLongPress: FROZEN_FN as (list: LikesUsers, emoji: number) => void,
  onShowFixedTextare: FROZEN_FN,
  onToggleExpand: FROZEN_FN as (id: Id) => void
} as const
