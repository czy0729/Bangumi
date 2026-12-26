/*
 * @Author: czy0729
 * @Date: 2026-12-26 21:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 21:40:00
 */
import { TABS } from '../../ds'
import { normalizePage } from '../ds'

describe('normalizePage', () => {
  it('旧版页签索引迁移到当前顺序', () => {
    const temple = TABS.findIndex(item => item.key === 'temple')
    const award = TABS.findIndex(item => item.key === 'award')
    expect(temple).toBe(2)
    expect(award).toBe(7)
    expect(normalizePage(2, undefined)).toBe(temple)
    expect(normalizePage(7, undefined)).toBe(temple)
    expect(normalizePage(8, undefined)).toBe(award)
    expect(normalizePage(3, undefined)).toBe(3)
  })

  it('越界与非法值回落到合法范围', () => {
    expect(normalizePage(8, 2)).toBe(7)
    expect(normalizePage(99, 2)).toBe(TABS.length - 1)
    expect(normalizePage(-1, 2)).toBe(0)
    expect(normalizePage(undefined, 2)).toBe(0)
  })
})
