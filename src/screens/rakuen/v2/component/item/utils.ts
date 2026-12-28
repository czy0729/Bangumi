/*
 * @Author: czy0729
 * @Date: 2022-09-03 11:16:24
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 帖子条目展示判定
 */

/** 是否小组 */
export function getIsGroup(topicId: string = '') {
  return topicId?.includes('group/')
}
