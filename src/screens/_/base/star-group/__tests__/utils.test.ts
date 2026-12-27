/*
 * @Author: czy0729
 * @Date: 2026-12-13 23:38:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 05:15:00
 *
 * 评分触摸区与填充边界
 */
import { CELL_WIDTH, ITEMS } from '../ds'
import { getDragScore, getFillOffset, getTapScore } from '../utils'

describe('getTapScore', () => {
  it('点击同一颗星在整星和半星间切换，降低评分先落半星', () => {
    const x = CELL_WIDTH * 2.1
    expect(getTapScore(0, x)).toBe(6)
    expect(getTapScore(6, x)).toBe(5)
    expect(getTapScore(5, x)).toBe(6)
    expect(getTapScore(10, x)).toBe(5)
  })
})

describe('getDragScore', () => {
  it('首尾越界钳制，滑动不能清空评分', () => {
    expect(getDragScore(-10)).toBe(1)
    expect(getDragScore(CELL_WIDTH * 5 + 10)).toBe(10)
  })

  it.each(ITEMS)('第 %i 颗星以中心为半分界线', item => {
    const center = CELL_WIDTH * (item - 0.5)
    expect(getDragScore(center - 1)).toBe(item * 2 - 1)
    expect(getDragScore(center)).toBe(item * 2)
  })
})

describe('getFillOffset', () => {
  it('七分为三颗整星和一颗半星，余星全空', () => {
    expect(ITEMS.map(item => getFillOffset(7, item))).toEqual([
      0,
      0,
      0,
      -CELL_WIDTH / 2,
      -CELL_WIDTH
    ])
  })

  it('动画中间帧按连续分数平移', () => {
    expect(getFillOffset(2.5, 2)).toBe(-CELL_WIDTH * 0.75)
  })
})
