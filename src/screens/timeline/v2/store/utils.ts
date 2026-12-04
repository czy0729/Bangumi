/*
 * @Author: czy0729
 * @Date: 2026-06-27 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-31 00:00:00
 *
 * 时间胶囊页列表筛选工具
 */
import { x18 } from '@utils'
import { URL_DEFAULT_AVATAR } from '@constants'

import type { TimelineItem } from '@stores/timeline/types'

/**
 * 过滤默认头像用户
 * @returns true 保留, false 过滤
 */
export const filterDefaultAvatar = (item: TimelineItem): boolean => {
  return !item.avatar?.src?.includes(URL_DEFAULT_AVATAR)
}

/**
 * 过滤 18x 内容
 * @returns true 保留, false 过滤
 */
export const filter18xContent = (item: TimelineItem): boolean => {
  if (!item?.p3?.url?.[0]) return true

  // 链接不一定是 HOST 域 (http / bangumi.tv / 相对路径 / 带查询串), 只按 /subject/{id} 取 id
  const match = String(item.p3.url[0]).match(/\/subject\/(\d+)/)
  if (!match) return true

  const title = String(item.p3.text?.[0] || '')
  return !x18(match[1], title)
}

/**
 * 日期去重：相邻相同日期只保留第一个
 */
export const deduplicateDates = (list: TimelineItem[]): TimelineItem[] => {
  return list.map((item, index) => ({
    ...item,
    // 缺日期的条目不做去重, 避免相邻两条都被写成空串
    date: index === 0 || !item.date || list[index - 1]?.date !== item.date ? item.date : ''
  }))
}
