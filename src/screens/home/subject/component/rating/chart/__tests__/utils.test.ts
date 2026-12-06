/*
 * @Author: czy0729
 * @Date: 2026-12-07 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 12:00:00
 *
 * 评分图表: 柱高、标准差与争议度档位
 */
import { getDeviation, getDispute, getHeight } from '../utils'

describe('getHeight', () => {
  it('缺值返回 0', () => {
    expect(getHeight(0, 10)).toBe(0)
    expect(getHeight(100, 0)).toBe(0)
  })

  it('占比很小的时候按最小高度展示', () => {
    expect(getHeight(100, 1)).toBe('4.608%')
  })

  it('超过上限按 66% 截断', () => {
    expect(getHeight(100, 46)).toBe('66%')
    expect(getHeight(100, 100)).toBe('66%')
  })

  it('中间值按比例计算且不带浮点长尾', () => {
    expect(getHeight(100, 10)).toBe('14.4%')
    expect(getHeight(100, 30)).toBe('43.2%')
  })
})

describe('getDeviation', () => {
  it('总数缺失返回 0', () => {
    expect(getDeviation(0, {} as any, 0)).toBe(0)
  })

  it('单档评分按与 10 分的差值计算', () => {
    expect(getDeviation(1, { 5: 1 } as any, 5)).toBe(5)
  })
})

describe('getDispute', () => {
  it('按档位返回文案', () => {
    expect(getDispute(0)).toBe('-')
    expect(getDispute(0.99)).toBe('异口同声')
    expect(getDispute(1)).toBe('基本一致')
    expect(getDispute(1.15)).toBe('略有分歧')
    expect(getDispute(1.3)).toBe('莫衷一是')
    expect(getDispute(1.45)).toBe('各执一词')
    expect(getDispute(1.6)).toBe('你死我活')
    expect(getDispute(1.75)).toBe('厨黑大战')
    expect(getDispute(3)).toBe('厨黑大战')
  })
})
