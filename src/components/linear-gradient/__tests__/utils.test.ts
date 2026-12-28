/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
import { getGradientStops, parseColor } from '../utils'

describe('parseColor', () => {
  it('解析 hex / rgb / rgba / 具名颜色', () => {
    expect(parseColor('#fff')).toEqual({ r: 255, g: 255, b: 255, a: 1 })
    expect(parseColor('#ff000080')).toEqual({ r: 255, g: 0, b: 0, a: 128 / 255 })
    expect(parseColor('rgb(255, 0, 0)')).toEqual({ r: 255, g: 0, b: 0, a: 1 })
    expect(parseColor('rgba(36, 36, 36, 0.5)')).toEqual({ r: 36, g: 36, b: 36, a: 0.5 })
    expect(parseColor('transparent')).toEqual({ r: 0, g: 0, b: 0, a: 0 })
  })

  it('无法解析时返回 null', () => {
    expect(parseColor('not-a-color')).toBeNull()
    expect(parseColor('#12')).toBeNull()
    expect(parseColor('rgb()')).toBeNull()
  })
})

describe('getGradientStops', () => {
  it('原始色标跳过细分且不影响默认插值缓存', () => {
    const colors = ['#fff', '#ccc', '#fff']
    const locations = [0.3, 0.5, 0.7]
    const normal = getGradientStops(colors, locations)
    const raw = getGradientStops(colors, locations, true, true)
    expect(raw).toEqual({ colors, locations })
    expect(raw).toBe(getGradientStops(colors, locations, false, true))
    expect(normal.colors.length).toBeGreaterThan(colors.length)
    expect(getGradientStops(colors, locations)).toBe(normal)
  })

  it('原始色标非法 locations 校验后回退为空', () => {
    expect(getGradientStops(['#fff', '#ccc'], [0.5, 0.2], true, true).locations).toBeNull()
    expect(getGradientStops(['#fff', '#ccc', '#000'], [0.3, 0.5], true, true).locations).toBeNull()
    expect(getGradientStops(['#fff', '#ccc'], [0.2, 0.8], true, true).locations).toEqual([
      0.2, 0.8
    ])
  })

  it('红到绿沿色相短路线经过黄色而不是灰绿', () => {
    const { colors, locations } = getGradientStops(['#ff0000', '#00ff00'])
    expect(colors).toHaveLength(17)
    expect(locations).toHaveLength(17)
    expect(colors[0]).toBe('#ff0000')
    expect(colors[16]).toBe('#00ff00')
    expect(colors[8]).toBe('rgba(255, 255, 0, 1)')
  })

  it('红到蓝走短路线经过品红', () => {
    const { colors } = getGradientStops(['#ff0000', '#0000ff'])
    expect(colors[8]).toBe('rgba(255, 0, 255, 1)')
  })

  it('关闭 hue 时退回线性插值', () => {
    const { colors } = getGradientStops(['#ff0000', '#00ff00'], null, false)
    expect(colors[8]).toBe('rgba(128, 128, 0, 1)')
  })

  it('无彩色端点使用线性插值', () => {
    const { colors } = getGradientStops(['#ffffff', '#ff0000'])
    expect(colors[8]).toBe('rgba(255, 128, 128, 1)')
  })

  it('半透明端点按 alpha 线性插值, 色相与饱和度同步插值', () => {
    const { colors } = getGradientStops(['rgba(255, 0, 0, 1)', 'rgba(0, 0, 255, 0.5)'])
    expect(colors[8]).toBe('rgba(255, 0, 255, 0.75)')
  })

  it('透明端点按预乘 alpha 插值, 不被透明端 RGB 污染', () => {
    const { colors } = getGradientStops(['rgba(0, 155, 0, 0)', 'rgba(255, 0, 0, 1)'])
    expect(colors[8]).toBe('rgba(255, 0, 0, 0.5)')
  })

  it('不同 RGB 且 alpha 同时变化时按预乘 alpha 插值', () => {
    const { colors } = getGradientStops(['rgba(255, 255, 255, 0.03)', 'rgba(0, 0, 0, 0.08)'])
    expect(colors[8]).toBe('rgba(70, 70, 70, 0.055)')
  })

  it('少于两个颜色时补齐为两色并复用缓存, 保留合法 locations', () => {
    const a = getGradientStops(['#ff0000'], [0.2, 0.8])
    const b = getGradientStops(['#ff0000'], [0.2, 0.8])
    expect(a).toBe(b)
    expect(a.colors).toEqual(['#ff0000', '#ff0000'])
    expect(a.locations).toEqual([0.2, 0.8])
  })

  it('少于两个颜色时忽略 hue 差异复用同一缓存, 非法 locations 回退 0/1', () => {
    const a = getGradientStops(['#ff0000'], null, true)
    const b = getGradientStops(['#ff0000'], null, false)
    expect(a).toBe(b)
    expect(getGradientStops(['#ff0000'], [0.8, 0.2]).locations).toEqual([0, 1])
  })

  it('同色透明度渐变只做线性插值', () => {
    const { colors } = getGradientStops(['rgba(255, 0, 0, 1)', 'rgba(255, 0, 0, 0)'])
    expect(colors[8]).toBe('rgba(255, 0, 0, 0.5)')
    expect(colors[16]).toBe('rgba(255, 0, 0, 0)')
  })

  it('多段渐变的每段独立选择插值方式并保留首尾色', () => {
    const { colors, locations } = getGradientStops(['#ff0000', '#00ff00', '#0000ff'])
    expect(colors).toHaveLength(33)
    expect(locations).toHaveLength(33)
    expect(colors[0]).toBe('#ff0000')
    expect(colors[16]).toBe('#00ff00')
    expect(colors[32]).toBe('#0000ff')
    expect(colors[8]).toBe('rgba(255, 255, 0, 1)')
    expect(colors[24]).toBe('rgba(0, 255, 255, 1)')
  })

  it('按传入的 locations 等比例细分', () => {
    const { colors, locations } = getGradientStops(['#ff0000', '#00ff00'], [0.2, 0.8])
    expect(colors[8]).toBe('rgba(255, 255, 0, 1)')
    expect(locations[0]).toBe(0.2)
    expect(locations[8]).toBeCloseTo(0.5)
    expect(locations[16]).toBe(0.8)
  })

  it('非法 locations 回退为均分', () => {
    const { locations } = getGradientStops(['#ff0000', '#00ff00'], [0.5, 0.2])
    expect(locations[0]).toBe(0)
    expect(locations[16]).toBe(1)
  })

  it('无法解析的颜色原样透传', () => {
    const stops = getGradientStops(['oklch(0.5 0.2 120)', '#fff'], [0.2, 0.8])
    expect(stops.colors).toEqual(['oklch(0.5 0.2 120)', '#fff'])
    expect(stops.locations).toEqual([0.2, 0.8])
  })

  it('相同入参复用缓存引用', () => {
    const a = getGradientStops(['#ff0000', '#00ff00'])
    const b = getGradientStops(['#ff0000', '#00ff00'])
    expect(a).toBe(b)
  })

  it('色标位置严格递增', () => {
    const { locations } = getGradientStops(['#ff0000', '#00ff00', '#0000ff'])
    for (let i = 1; i < locations.length; i++) {
      expect(locations[i]).toBeGreaterThan(locations[i - 1])
    }
  })
})
