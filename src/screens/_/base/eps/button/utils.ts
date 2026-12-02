/*
 * @Author: czy0729
 * @Date: 2022-05-25 17:20:56
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 20:54:55
 */
import { systemStore } from '@stores'
import { date, desc, HTMLDecode } from '@utils'
import { TEXT_MENU_SPLIT_LEFT, TEXT_MENU_SPLIT_RIGHT, TEXT_MENU_TOPIC, WEB, WSA } from '@constants'

import type { Ep } from '@stores/subject/types'
import type { UserProgressMap } from '../types'

/** 昨天的 23:59:59, 用于判断放送时间是否在今天以前 */
function getYesterdayEnd() {
  const d = new Date()
  d.setDate(d.getDate() - 1)

  return date('Y-m-d 23:59:59', Math.floor(d.getTime() / 1000))
}

const TODAY = getYesterdayEnd()

export function getPopoverData(
  item: Ep,
  isSp: boolean,
  canPlay: boolean,
  login: boolean,
  advance: boolean,
  userProgress: UserProgressMap,
  epStatus: string
) {
  const discuss = HTMLDecode(
    `(+${item.comment || 0}) ${item.name_cn || item.name || TEXT_MENU_TOPIC}`
  )

  // 计算放送时间是否在今天以后
  let canAddCalendar = !WEB && !WSA && !userProgress[item.id] && !isSp
  try {
    if (canAddCalendar && item?.airdate) {
      canAddCalendar = desc(String(item.airdate), TODAY) !== -1
    }
  } catch (error) {
    canAddCalendar = false
  }

  const data: string[] = []
  if (login) {
    const userProgressValue = userProgress[item.id]
    if (userProgressValue && epStatus) {
      data.push(`${userProgressValue}${TEXT_MENU_SPLIT_LEFT}${epStatus}${TEXT_MENU_SPLIT_RIGHT}`)
    }
    if (userProgressValue !== '看过') {
      data.push('看过')
      if (!isSp) data.push('看到')
    }
    if (advance) data.push('想看', '抛弃')
    if (userProgressValue) data.push('撤销')
  }

  if (canAddCalendar) data.push('添加提醒')
  data.push(discuss)

  if (systemStore.setting.showLegalSource && canPlay) data.push('正版播放')

  return data
}

export function getType(progress: UserProgressMap[string], status: Ep['status']) {
  switch (progress) {
    case '想看':
      return 'main'

    case '看过':
      return 'primary'

    case '抛弃':
      return 'dropped'

    default:
      break
  }

  switch (status) {
    case 'Air':
      return 'ghostPlain'

    case 'Today':
      return 'ghostSuccess'

    default:
      return 'disabled'
  }
}
