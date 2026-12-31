/*
 * @Author: czy0729
 * @Date: 2026-12-04 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 05:35:45
 *
 * 验证超展开列表回复数解析与展示文本: 多种网页格式、无法解析时跳过与兜底展示
 */
import { formatReplies, isReplySuccess, parseReplies } from '../utils'

describe('isReplySuccess', () => {
  it.each([true, false])('传输失败时回复和编辑均失败，iOS=%s', ios => {
    expect(isReplySuccess(null, false, ios)).toBe(false)
    expect(isReplySuccess(null, true, ios)).toBe(false)
  })

  it.each(['', '<html>', '{}', 'null', '{"status":"error"}'])(
    'HTTP 200 返回 %j 时只有 iOS 非编辑回复判失败',
    response => {
      expect(isReplySuccess(response, false, true)).toBe(false)
      expect(isReplySuccess(response, false, false)).toBe(true)
      expect(isReplySuccess(response, true, true)).toBe(true)
      expect(isReplySuccess(response, true, false)).toBe(true)
    }
  )

  it('iOS 回复接受状态为 ok 的响应', () => {
    expect(isReplySuccess('{"status":"ok"}', false, true)).toBe(true)
  })
})

describe('parseReplies', () => {
  it('纯数字直接转换', () => {
    expect(parseReplies('12')).toBe(12)
  })

  it('兼容 replies 后缀与括号写法', () => {
    expect(parseReplies('12 replies')).toBe(12)
    expect(parseReplies('(+12)')).toBe(12)
  })

  it('兼容千分位逗号', () => {
    expect(parseReplies('1,234')).toBe(1234)
  })

  it('空值与无法解析时返回 undefined', () => {
    expect(parseReplies('')).toBeUndefined()
    expect(parseReplies('abc')).toBeUndefined()
    expect(parseReplies(undefined as unknown as string)).toBeUndefined()
  })
})

describe('parseReplies / formatReplies 往返', () => {
  it('formatReplies 的输出能被 parseReplies 还原', () => {
    for (const count of [0, 5, 1234]) {
      expect(parseReplies(formatReplies(count))).toBe(count)
    }
  })
})

describe('formatReplies', () => {
  it('有效计数加前缀', () => {
    expect(formatReplies(5)).toBe('+5')
    expect(formatReplies(0)).toBe('+0')
  })

  it('无法解析时兜底为 +0', () => {
    expect(formatReplies(undefined)).toBe('+0')
  })
})
