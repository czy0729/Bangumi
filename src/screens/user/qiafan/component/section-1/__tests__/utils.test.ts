/*
 * @Author: czy0729
 * @Date: 2026-12-07 16:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 16:00:00
 *
 * 图表纵轴刻度与最大值兜底
 */
import { getMaxCount, getTicks } from '../utils'

describe('getTicks', () => {
  it('步长取不超过 4 个刻度的最小值', () => {
    expect(getTicks(21)).toEqual([0, 10, 20])
    expect(getTicks(101)).toEqual([0, 50, 100])
  })

  it('max 为 0 时只有 0 刻度', () => {
    expect(getTicks(0)).toEqual([0])
  })

  it('步长表都不够用时按 max / 4 向上取整', () => {
    expect(getTicks(10000)).toEqual([0, 2500, 5000, 7500, 10000])
  })
})

describe('getMaxCount', () => {
  it('全零周按 1 兜底', () => {
    expect(getMaxCount([{ w: 0, c: 0 }])).toBe(1)
  })

  it('返回周最大值', () => {
    expect(
      getMaxCount([
        { w: 0, c: 3 },
        { w: 1, c: 7 }
      ])
    ).toBe(7)
  })
})
