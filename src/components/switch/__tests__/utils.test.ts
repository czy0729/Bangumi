/*
 * @Author: czy0729
 * @Date: 2026-09-03 00:12:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-03 00:14:13
 */
import { dragProgress, dragTarget, geometry, gestureAxis } from '../utils'

describe('geometry', () => {
  it('无行程、过矮或非有限尺寸整组回退，合法尺寸保留', () => {
    for (const [width, height] of [
      [32, 32],
      [60, 4],
      [NaN, 20],
      [Infinity, 32],
      [60, NaN]
    ]) {
      expect(geometry(width, height)).toEqual(geometry())
    }
    const size = geometry()
    expect(size).toMatchObject({ width: 56, height: 25, thumbHeight: 21 })
    expect(size.thumbWidth / size.thumbHeight).toBeCloseTo(37 / 24)
    expect(size.thumbWidth + size.travel + 4).toBe(size.width)
    expect(geometry(70, 40, 'circle')).toMatchObject({
      thumbWidth: 36,
      thumbHeight: 36,
      travel: 30
    })
    const narrow = geometry(30, 28)
    expect(narrow.travel).toBeGreaterThan(0)
    expect(narrow.thumbWidth + narrow.travel + 4).toBe(30)
  })
})

describe('gestureAxis', () => {
  it('方向相等时让给滚动，横向达到阈值才拖动', () => {
    expect(gestureAxis(-5, 5)).toBe('tap')
    expect(gestureAxis(6, -6)).toBe('vertical')
    expect(gestureAxis(-6, 5)).toBe('horizontal')
  })

  it('拖动限位、方向镜像，中点保留原值', () => {
    expect(dragProgress(true, -30, 20, false)).toBe(0)
    expect(dragProgress(false, -30, 20, true)).toBe(1)
    expect(dragProgress(true, 5, 20, true)).toBe(0.75)
    expect(dragTarget(0.5, true)).toBe(true)
    expect(dragTarget(0.5, false)).toBe(false)
    expect(dragTarget(0.51, false)).toBe(true)
    expect(dragTarget(0.49, true)).toBe(false)
  })
})
