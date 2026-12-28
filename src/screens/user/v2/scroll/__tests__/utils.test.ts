/*
 * @Author: czy0729
 * @Date: 2026-12-28 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * 头部折叠与分类列表坐标
 */
import { getHeaderLayout, getHeaderMotion, getTargetOffset, resizeHeader } from '../utils'

describe('resizeHeader', () => {
  it('横竖屏切换后保留吸顶与半折叠状态', () => {
    expect(resizeHeader(140, 140, 240)).toBe(240)
    expect(resizeHeader(120, 240, 140)).toBe(70)
    expect(resizeHeader(-30, 240, 140)).toBe(0)
  })
})

describe('getHeaderLayout', () => {
  it('吸顶后工具栏起点与分类栏底部重合', () => {
    const { spacer, range } = getHeaderLayout(340, 110, 16, 48)
    expect(range).toBe(230)
    expect(spacer - range).toBe(110 - 16 + 48)
  })

  it('小容器不产生负折叠距离', () => {
    expect(getHeaderLayout(90, 110, 16, 48).range).toBe(0)
  })
})

describe('getTargetOffset', () => {
  it.each([0, 100, 230])('未加载页首帧与测量后保持相同位置，折叠距离 %i', y => {
    const { range, spacer } = getHeaderLayout(340, 110, 16, 48)
    const initial = getTargetOffset(y, range, 0)
    expect(spacer - initial).toBe(spacer - y)
    expect(getTargetOffset(y, range, 0, range)).toBe(initial)
  })

  it('重挂时保留已吸顶分类的浏览深度，测量后再限制最大偏移', () => {
    expect(getTargetOffset(230, 230, 650)).toBe(650)
    expect(getTargetOffset(230, 230, 650, 400)).toBe(400)
  })

  it('展开和半收起时只同步头部，不继承下拉回弹', () => {
    expect(getTargetOffset(-60, 230, 650, 800)).toBe(0)
    expect(getTargetOffset(100, 230, 650, 800)).toBe(100)
  })

  it('吸顶后保留各分类的深度，未滚动过的分类对齐吸顶位置', () => {
    expect(getTargetOffset(230, 230, 650, 800)).toBe(650)
    expect(getTargetOffset(230, 230, 0, 800)).toBe(230)
  })

  it('短列表和筛选后的位置不越界', () => {
    expect(getTargetOffset(230, 230, 650, 230)).toBe(230)
    expect(getTargetOffset(230, 230, 650, 320)).toBe(320)
  })
})

describe('getHeaderMotion', () => {
  it('下拉时图片上沿保持在屏幕顶部，下沿与分类栏同步', () => {
    const { translateY, scale, imageY, progress } = getHeaderMotion(-80, 240, 320)
    expect(progress).toBe(0)
    expect(translateY).toBe(80)
    expect(translateY + imageY - (scale - 1) * 160).toBe(0)
    expect(translateY + imageY + (scale + 1) * 160).toBe(400)
  })

  it('超过吸顶距离后头部不再移动', () => {
    expect(getHeaderMotion(120, 240, 320).progress).toBe(0.5)
    expect(getHeaderMotion(800, 240, 320)).toEqual({
      translateY: -240,
      scale: 1,
      imageY: 0,
      progress: 1
    })
  })
})
