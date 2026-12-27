/*
 * @Author: czy0729
 * @Date: 2026-12-25 02:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 02:00:00
 *
 * 多段构成条宽度分配测试
 */
import { allocateWidths } from '../utils'

describe('allocateWidths', () => {
  it('总和严格等于目标整数像素且比例单调', () => {
    const values = [40, 30, 20, 10]
    const widths = allocateWidths(values, 200, 8)
    expect(widths.reduce((a, b) => a + b, 0)).toBe(200)
    expect(widths[0]).toBeGreaterThan(widths[1])
    expect(widths[1]).toBeGreaterThan(widths[2])
    expect(widths[2]).toBeGreaterThan(widths[3])
  })

  it('精炼概率不放大小概率分段，零概率不占宽', () => {
    expect(allocateWidths([1, 75, 20, 4, 0], 300, 0)).toEqual([3, 225, 60, 12, 0])
  })

  it('目标宽足够时每段保底一个菱形间距', () => {
    const values = [0.1, 100, 0.1, 0.1]
    const widths = allocateWidths(values, 120, 12)
    expect(widths.reduce((a, b) => a + b, 0)).toBe(120)
    widths.forEach(w => expect(w).toBeGreaterThanOrEqual(12))
  })

  it('目标宽过窄时每段仍非零且不超出目标宽', () => {
    const widths = allocateWidths([1, 1, 1, 1], 10, 12)
    expect(widths.reduce((a, b) => a + b, 0)).toBe(10)
    widths.forEach(w => expect(w).toBeGreaterThan(0))
  })
})
