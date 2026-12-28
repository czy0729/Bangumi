/*
 * @Author: czy0729
 * @Date: 2026-08-10 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
import { _colorTinygrailBorder, _colorTinygrailIcon } from '@styles/colors'
import { getShimmerColors, getSkeletonColor } from '../utils'

const mockTheme = {
  isDark: false,
  colorBg: '#ffffff',
  colorIcon: '#cccccc',
  _colorDarkModeLevel1: '#222222',
  _colorDarkModeLevel2: '#333333'
}

jest.mock('@stores', () => ({
  get _() {
    return mockTheme
  }
}))

describe('getShimmerColors', () => {
  it('浅色模式两种风格复用背景和图标色', () => {
    mockTheme.isDark = false
    const colors = getShimmerColors()
    expect(colors).toEqual(['#ffffff', '#cccccc', '#ffffff'])
    expect(getShimmerColors('tinygrail')).toBe(colors)
    expect(getSkeletonColor('tinygrail')).toBe(colors[0])
  })

  it('深色模式使用深色层级, 小圣杯使用固定色', () => {
    mockTheme.isDark = true
    expect(getShimmerColors()).toEqual(['#222222', '#333333', '#222222'])
    expect(getSkeletonColor()).toBe('#222222')
    expect(getShimmerColors('tinygrail')).toEqual([
      _colorTinygrailBorder,
      _colorTinygrailIcon,
      _colorTinygrailBorder
    ])
    expect(getSkeletonColor('tinygrail')).toBe(_colorTinygrailBorder)
  })

  it('同模式下颜色变化后更新缓存, 不修改已返回的色标', () => {
    mockTheme.isDark = false
    const colors = getShimmerColors()
    try {
      mockTheme.colorIcon = '#999999'
      expect(getShimmerColors()[1]).toBe('#999999')
      expect(colors[1]).toBe('#cccccc')
    } finally {
      mockTheme.colorIcon = '#cccccc'
    }
  })
})
