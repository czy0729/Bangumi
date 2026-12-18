/*
 * @Author: czy0729
 * @Date: 2026-12-18 21:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 00:00:00
 *
 * 一次启动内配额: 上限与跨句柄共享计数
 */
import { takeQuota } from '../quota'

describe('takeQuota', () => {
  it('达到上限后返回 false', () => {
    const name = 'test.quota.cap'

    expect(takeQuota(name, 2)).toBe(true)
    expect(takeQuota(name, 2)).toBe(true)
    expect(takeQuota(name, 2)).toBe(false)
  })

  it('同名共享同一计数, 不同名互不影响', () => {
    const first = 'test.quota.shared.a'
    const other = 'test.quota.shared.b'

    expect(takeQuota(first, 1)).toBe(true)
    expect(takeQuota(first, 1)).toBe(false)
    expect(takeQuota(other, 1)).toBe(true)
  })
})