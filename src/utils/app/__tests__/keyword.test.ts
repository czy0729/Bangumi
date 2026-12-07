/*
 * @Author: czy0729
 * @Date: 2026-12-08 10:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 20:30:00
 *
 * 敏感词命中判定: ASCII 词首 / CJK 子串
 */
import { matchBlockedKeyword } from '../keyword'

describe('matchBlockedKeyword', () => {
  it('ASCII 关键词只匹配词首', () => {
    expect(matchBlockedKeyword('galgame', 'gal')).toBe(true)
    expect(matchBlockedKeyword('legal', 'gal')).toBe(false)
    expect(matchBlockedKeyword('portugal', 'gal')).toBe(false)
    expect(matchBlockedKeyword('illegals', 'gal')).toBe(false)
  })

  it('数字关键词两侧不能紧邻数字', () => {
    expect(matchBlockedKeyword('(2018)', '18')).toBe(false)
    expect(matchBlockedKeyword('180', '18')).toBe(false)
    expect(matchBlockedKeyword('1818', '18')).toBe(false)
    // 字母后、汉字前仍算独立数字
    expect(matchBlockedKeyword('R18', '18')).toBe(true)
    expect(matchBlockedKeyword('18禁', '18')).toBe(true)
    expect(matchBlockedKeyword('18+', '18')).toBe(true)
    expect(matchBlockedKeyword('rated 18', '18')).toBe(true)
  })

  it('词首判定覆盖多次出现', () => {
    expect(matchBlockedKeyword('legal galgame', 'gal')).toBe(true)
  })

  it('两字母关键词在词首仍会命中', () => {
    // bl 太短, bleach / blaze 这类正常词无法排除, 需要词表层面决定是否保留
    expect(matchBlockedKeyword('bleach', 'bl')).toBe(true)
    expect(matchBlockedKeyword('bl game', 'bl')).toBe(true)
    expect(matchBlockedKeyword('table', 'bl')).toBe(false)
    // 字母关键词边界沿用 rakuen 原口径, 数字前缀不破坏命中
    expect(matchBlockedKeyword('1gal', 'gal')).toBe(true)
  })

  it('CJK 关键词按子串', () => {
    expect(matchBlockedKeyword('交响情人梦', '交')).toBe(true)
    expect(matchBlockedKeyword('normal', '交')).toBe(false)
  })

  it('关键字含正则元字符时不会失效', () => {
    expect(matchBlockedKeyword('price 18+', '18+')).toBe(true)
    expect(matchBlockedKeyword('18+', '18+')).toBe(true)
  })
})
