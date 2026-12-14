/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 条目展示时间与类型推断
 */
// @utils barrel 会引入 reanimated, 测试里只取纯函数
jest.mock('@utils', () => ({
  lastDate: jest.requireActual('@utils/utils/relative-time').lastDate
}))

import { getDisplayTime, getSubjectType } from '../utils'

describe('getDisplayTime', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-12-15T12:00:00Z'))
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('没有 epoch 时用原文', () => {
    expect(getDisplayTime(undefined, '2天前 · mobile')).toBe('2天前 · mobile')
  })

  it('按 epoch 重算并保留原文后缀', () => {
    const epoch = Math.floor(Date.now() / 1000) - 2 * 24 * 60 * 60
    expect(getDisplayTime(epoch, '旧文本 · mobile')).toBe('2天前 · mobile')
  })
})

describe('getSubjectType', () => {
  it('按 p2 / p4 文案推断类型', () => {
    expect(getSubjectType('读过', '')).toBe('书籍')
    expect(getSubjectType('', '音乐')).toBe('音乐')
    expect(getSubjectType('玩过', '')).toBe('游戏')
    expect(getSubjectType('想看', '')).toBe('动画')
  })
})
