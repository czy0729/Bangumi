/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 02:06:40
 *
 * 验证敏感条目判断: ID 集合命中、关键词兜底、缓存对判定结果的影响
 */
jest.mock('@assets/json', () => ({
  getJSON: jest.fn(() => [999])
}))

jest.mock('../../cache', () => ({
  ensureCacheLimit: jest.fn()
}))

jest.mock('../ds', () => ({
  NSFW_CACHE_MAP: new Map(),
  NSFW_CACHE_MAX: 500,
  NSFW_KEYWORDS: ['里番'],
  X18_DS: ['里番', '18'],
  X18S_CACHE_MAP: new Map(),
  X18S_CACHE_MAX: 500
}))

import { NSFW_CACHE_MAP, X18S_CACHE_MAP } from '../ds'
import { x18, x18s } from '../x18'

// 缓存是模块级的, 用例执行顺序不固定, 每条都从干净状态开始
beforeEach(() => {
  NSFW_CACHE_MAP.clear()
  X18S_CACHE_MAP.clear()
})

describe('x18', () => {
  it('ID 命中敏感集合', () => {
    expect(x18(999)).toBe(true)
  })

  it('普通 ID 与空值返回 false', () => {
    expect(x18(1)).toBe(false)
    expect(x18(0)).toBe(false)
  })

  it('字符串 ID 会归一为数字', () => {
    expect(x18('/subject/999')).toBe(true)
  })

  it('带 title 判定为 false 时不再写入缓存', () => {
    // 带 title 的 false 不足以代表该 id 的结论, 不应占用缓存与限流检查
    expect(x18(2, '普通标题')).toBe(false)
    expect(NSFW_CACHE_MAP.has(2)).toBe(false)
  })

  it('带 title 的判定不被无 title 的缓存覆盖', () => {
    // 先无 title 判定一次, 结果写入缓存
    expect(x18(1)).toBe(false)

    // 同一 id 带敏感标题时仍应命中关键词
    expect(x18(1, '这是里番讨论')).toBe(true)
  })
})

describe('x18s', () => {
  it('词库命中即敏感, 大小写不敏感', () => {
    expect(x18s('里番')).toBe(true)
    expect(x18s('18x')).toBe(true)
    expect(x18s('18X')).toBe(true)
    expect(x18s('普通标签')).toBe(false)
  })
})
