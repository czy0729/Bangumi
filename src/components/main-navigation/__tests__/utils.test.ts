/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { pressTab } from '@src/navigations/tab-bar/press'
import { barGeometry, indicatorDuration, labelLayout, toolbarGeometry } from '../utils'

import type { Navigation } from '@types'

describe('barGeometry', () => {
  it.each([
    [280, 6, 280, 48],
    [300, 6, 296, 48],
    [320, 6, 304, 296 / 6],
    [360, 5, 328, 64],
    [360, 2, 216, 104],
    [412, 6, 380, 62],
    [600, 6, 552, 544 / 6],
    [840, 5, 528, 104]
  ])('安全宽 %i、%i 项按实际格宽定位', (width, count, bar, cell) => {
    const result = barGeometry(width, count)
    expect(result.bar).toBe(bar)
    expect(result.cell).toBeCloseTo(cell)
    expect(result.scroll).toBe(width < 48 * count)
  })

  it('分屏不压缩热区，非整数密度下末项不累积误差', () => {
    for (let n = 2; n <= 6; n++) {
      for (let width = 90; width <= 840; width += 3) {
        const { bar, cell, padding, scroll } = barGeometry(width, n)
        expect(cell).toBeGreaterThanOrEqual(48)
        expect(bar).toBeLessThanOrEqual(Math.min(width, 600))
        if (!scroll) {
          const end = Math.round((padding + cell * (n - 0.5)) * 2.625) / 2.625
          expect(Math.abs(bar - padding - cell / 2 - end)).toBeLessThan(1 / 2.625)
        }
      }
    }
  })

  it('六项统一缩字，放大字体优先整行显示目的地', () => {
    const { cell } = barGeometry(320, 6)
    expect(labelLayout(cell, false, 1, 4)).toMatchObject({
      fontSize: 11,
      single: false,
      height: 64
    })
    expect(labelLayout(cell, true, 1.5, 4)).toMatchObject({
      fontSize: 18,
      single: true,
      height: 80,
      horizontal: false
    })
    expect(labelLayout(104, true, 1, 4)).toMatchObject({ horizontal: true, height: 56, pill: 96 })
    expect(labelLayout(64, false, 2, 4, 96, 64).height).toBe(120)
  })
})

describe('toolbarGeometry', () => {
  it('双组与状态入口均保留独立热区', () => {
    expect(toolbarGeometry(360, 96, 96)).toMatchObject({ center: 120, start: 120 })
    expect(toolbarGeometry(320, 96, 96)).toMatchObject({ center: 96, start: 112 })
    expect(toolbarGeometry(280, 96, 96).content).toBeGreaterThan(280)
    expect(toolbarGeometry(320, 0, 48).start).toBe(94)
  })
})

describe('indicatorDuration', () => {
  it('从当前中心判断打断后的移动时长', () => {
    expect([0.1, 64, 80, 128, 170].map(d => indicatorDuration(d, 64, 1 / 2.625))).toEqual([
      0, 200, 240, 240, 180
    ])
  })
})

describe('pressTab', () => {
  it.each([true, false])('事件被阻止时不导航也不重发，选中状态 %s', selected => {
    const emit = jest.fn(() => ({ defaultPrevented: true }))
    const navigate = jest.fn()
    pressTab({ emit, navigate } as unknown as Navigation, { name: 'Home', key: 'h' }, selected)
    expect(emit).toHaveBeenCalledTimes(1)
    expect(navigate).not.toHaveBeenCalled()
  })
  it('仅重复点击发出原有派生事件', () => {
    const emit = jest.fn(() => ({ defaultPrevented: false }))
    const navigate = jest.fn()
    const navigation = { emit, navigate } as unknown as Navigation
    const route = { name: 'Home', key: 'h' } as const
    pressTab(navigation, route, false)
    expect(navigate).toHaveBeenCalledWith('Home')
    expect(emit).toHaveBeenCalledTimes(1)
    pressTab(navigation, route, true)
    expect(navigate).toHaveBeenCalledTimes(1)
    expect(emit).toHaveBeenLastCalledWith({
      type: 'appTabPress|Home',
      target: 'h',
      canPreventDefault: true
    })
  })
})
