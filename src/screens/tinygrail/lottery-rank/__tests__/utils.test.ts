/*
 * @Author: czy0729
 * @Date: 2026-12-04 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 04:14:16
 *
 * 验证抽奖排行收益计算: 百分比与总额、无数据兜底、日期键格式
 */
import { getDay, getPercent, getTotal } from '../utils'

import type { Detail } from '../types'

/** 构造详情数据 */
function detail(partial: Partial<Detail> = {}): Detail {
  return { price: 100, total: 120, ...partial } as Detail
}

describe('getPercent', () => {
  it('按 (total - price) / price 计算', () => {
    expect(getPercent(detail())).toBeCloseTo(0.2)
  })

  it('price 为 0 时以 100000 兜底, 避免除零', () => {
    expect(getPercent(detail({ price: 0, total: 100 }))).toBeCloseTo(100 / 100000)
  })

  it('无数据返回极小值标记', () => {
    expect(getPercent(undefined as unknown as Detail)).toBe(-100000)
  })
})

describe('getTotal', () => {
  it('返回收益差值', () => {
    expect(getTotal(detail())).toBe(20)
  })

  it('无数据返回极小值标记', () => {
    expect(getTotal(undefined as unknown as Detail)).toBe(-100000)
  })
})

describe('getDay', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date(2026, 11, 6, 12))
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('返回 YYMMDD 形式的键', () => {
    expect(getDay()).toBe('261206')
    expect(getDay(1)).toBe('261205')
    expect(getDay(7)).toBe('261129')
  })
})
