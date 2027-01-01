/*
 * @Author: czy0729
 * @Date: 2027-01-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 00:00:00
 */
import { getOverlayPosition, getPressAnchor, measureOverlayAnchor } from '../anchor'

import type { ViewInstance } from '@types'

describe('getPressAnchor', () => {
  it('保留零坐标和小数，不持有事件对象', () => {
    const event = { pageX: 0, pageY: 120.75 }
    const anchor = getPressAnchor(event)
    event.pageY = 400
    expect(anchor).toEqual({ x: 0, y: 120.75, anchorHeight: 0 })
  })

  it('无障碍激活或坐标无效时使用窗口中心', () => {
    const center = { x: 187.5, y: 406, anchorHeight: 0 }
    expect(getPressAnchor()).toEqual(center)
    expect(getPressAnchor({})).toEqual(center)
    expect(getPressAnchor({ pageX: 1, pageY: NaN })).toEqual(center)
  })
})

describe('measureOverlayAnchor', () => {
  it('使用根视图坐标和按钮实际尺寸，忽略局部坐标', () => {
    const measure: ViewInstance['measure'] = callback => callback(1, 2, 40, 28, 200, 320)
    const onMeasure = jest.fn()
    measureOverlayAnchor({ measure } as ViewInstance, onMeasure)
    expect(onMeasure).toHaveBeenCalledWith({ x: 220, y: 320, anchorHeight: 28 })
  })
})

describe('getOverlayPosition', () => {
  it('上方刚好放下时向上，少一点空间就向下', () => {
    expect(getOverlayPosition(192, 120, 44, 810)).toEqual({ showAbove: true, top: 52 })
    expect(getOverlayPosition(191, 120, 44, 810)).toEqual({ showAbove: false, top: 215 })
  })

  it('缩略框和贴贴分别使用各自的触点间距', () => {
    expect(getOverlayPosition(320, 120, 44, 810).top).toBe(180)
    expect(getOverlayPosition(100, 120, 44, 810).top).toBe(124)
    const likes = { anchorHeight: 0, preferAbove: false }
    expect(getOverlayPosition(720, 120, 44, 810, likes).top).toBe(590)
    expect(getOverlayPosition(100, 120, 44, 810, likes).top).toBe(140)
  })

  it('两侧都不够时选择空间较大的一侧，并限制在安全区内', () => {
    expect(getOverlayPosition(130, 120, 24, 264)).toEqual({ showAbove: false, top: 136 })
    expect(getOverlayPosition(150, 120, 24, 264)).toEqual({ showAbove: true, top: 32 })
  })

  it('菜单锚点按按钮上下沿定位，下方不足时向上翻转', () => {
    const below = { anchorHeight: 32, preferAbove: false }
    const above = { anchorHeight: 32, preferAbove: true }
    expect(getOverlayPosition(250, 100, 44, 810, below)).toEqual({ showAbove: false, top: 290 })
    expect(getOverlayPosition(250, 100, 44, 810, above)).toEqual({ showAbove: true, top: 142 })
    expect(getOverlayPosition(250, 100, 44, 385, below)).toEqual({ showAbove: true, top: 142 })
  })

  it('窗口变矮时优先压缩边距，不裁掉卡片', () => {
    expect(getOverlayPosition(80, 120, 24, 150).top).toBe(27)
  })

  it('点击坐标超出窗口时仍限制卡片位置', () => {
    expect(getOverlayPosition(0, 120, 44, 810).top).toBe(52)
    expect(getOverlayPosition(1000, 120, 44, 810).top).toBe(682)
  })
})
