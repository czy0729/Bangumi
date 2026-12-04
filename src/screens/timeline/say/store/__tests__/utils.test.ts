/*
 * @Author: czy0729
 * @Date: 2026-12-04 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 05:36:30
 *
 * 验证吐槽提交响应的状态解析: 合法 JSON 取 status, 非法/缺失一律 undefined
 */
import { parseStatus } from '../utils'

describe('parseStatus', () => {
  it('取出 status 字段', () => {
    expect(parseStatus('{"status":"ok"}')).toBe('ok')
  })

  it('缺少 status 字段返回 undefined', () => {
    expect(parseStatus('{"foo":1}')).toBeUndefined()
  })

  it('非 JSON 与空串返回 undefined, 不抛错', () => {
    expect(parseStatus('invalid')).toBeUndefined()
    expect(parseStatus('')).toBeUndefined()
  })
})
