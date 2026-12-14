/*
 * @Author: czy0729
 * @Date: 2022-06-17 20:20:46
 * @Last Modified by:   czy0729
 * @Last Modified time: 2022-06-17 20:20:46
 */
import { lastDate } from '@utils'

import type { SubjectTypeCn } from '@types'

export function matchSubjectId(url: string = '') {
  if (typeof url !== 'string') return 0

  const match = url.match(/\d+/)
  if (match && match.length) return match[0]

  return 0
}

/**
 * 条目展示时间
 *
 * @param epoch 发布时间戳 (秒)
 * @param time  原文相对时间, 用于保留 ' · mobile' 之类的后缀
 */
export function getDisplayTime(epoch?: number | string, time?: string) {
  const text = String(time || '')
  if (!epoch) return text

  return `${lastDate(epoch, false, true)}${(text.match(/ · .+$/) || [])[0] || ''}`
}

/**
 * 条目类型 (由 p2 / p4 文案推断)
 *
 * @param p2Text 动作描述
 * @param p4Text 动作补充
 */
export function getSubjectType(p2Text?: string, p4Text?: string) {
  let type: SubjectTypeCn = '动画'
  if (p2Text?.includes('读') || p4Text?.includes('书籍')) {
    type = '书籍'
  } else if (p2Text?.includes('听') || p4Text?.includes('音乐')) {
    type = '音乐'
  } else if (p2Text?.includes('玩') || p4Text?.includes('游戏')) {
    type = '游戏'
  }

  return type
}
