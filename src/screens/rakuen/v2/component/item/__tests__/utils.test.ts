/*
 * @Author: czy0729
 * @Date: 2022-09-03 11:16:24
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 验证帖子条目展示判定: 小组前缀
 */
import { getIsGroup } from '../utils'

describe('getIsGroup', () => {
  it('按 topicId 是否带 group 前缀判定', () => {
    expect(getIsGroup('group/1')).toBe(true)
    expect(getIsGroup('subject/1')).toBe(false)
    expect(getIsGroup()).toBe(false)
  })
})
