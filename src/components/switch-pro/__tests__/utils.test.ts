/*
 * @Author: czy0729
 * @Date: 2026-09-03 00:12:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-03 00:14:13
 */
import { dragProgress, dragTarget, geometry, gestureAxis } from '../../switch/utils'
import { getHandlerSize, getNextToggleable, getOffset } from '../utils'

describe('geometry', () => {
  it('无行程、过矮或非有限尺寸整组回退，合法尺寸保留', () => {
    for (const [width, height] of [
      [32, 32],
      [60, 4],
      [NaN, 20],
      [Infinity, 32],
      [60, NaN]
    ]) {
      expect(geometry(width, height)).toEqual({ width: 52, height: 32, thumb: 28, travel: 20 })
    }
    expect(geometry(70, 40)).toEqual({ width: 70, height: 40, thumb: 36, travel: 30 })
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

describe('getOffset', () => {
  it('返回容器总宽减去圆圈直径的净移动距离', () => {
    expect(getOffset(52, 32)).toBe(20)
  })

  it('width 与 height 相等时无移动距离', () => {
    expect(getOffset(32, 32)).toBe(0)
  })

  it('width 小于 height 时下限为 0, 避免开启态圆圈移出容器左侧', () => {
    expect(getOffset(32, 52)).toBe(0)
  })
})

describe('getHandlerSize', () => {
  it('返回容器高度减去上下留白后的圆圈直径', () => {
    expect(getHandlerSize(32)).toBe(28)
  })

  it('高度为 4 时圆圈直径为 0', () => {
    expect(getHandlerSize(4)).toBe(0)
  })

  it('高度小于留白时下限为 0, 避免生成负尺寸样式', () => {
    expect(getHandlerSize(2)).toBe(0)
  })
})

describe('getNextToggleable', () => {
  it('关闭状态向右拖 (切换方向) 允许切换', () => {
    expect(getNextToggleable(false, 5)).toBe(true)
  })

  it('关闭状态向右拖很远仍允许切换', () => {
    expect(getNextToggleable(false, 100)).toBe(true)
  })

  it('开启状态向左拖 (切换方向) 允许切换', () => {
    expect(getNextToggleable(true, -5)).toBe(true)
  })

  it('开启状态向左拖很远仍允许切换', () => {
    expect(getNextToggleable(true, -100)).toBe(true)
  })

  it('关闭状态向左 (反向) 拖未达到阈值仍允许切换', () => {
    expect(getNextToggleable(false, -9)).toBe(true)
  })

  it('开启状态向右 (反向) 拖未达到阈值仍允许切换', () => {
    expect(getNextToggleable(true, 9)).toBe(true)
  })

  it('反向拖动恰好达到 10px 取消阈值时禁止切换', () => {
    expect(getNextToggleable(false, -10)).toBe(false)
    expect(getNextToggleable(true, 10)).toBe(false)
  })

  it('未拖动 (dx 为 0) 时允许切换', () => {
    expect(getNextToggleable(false, 0)).toBe(true)
    expect(getNextToggleable(true, 0)).toBe(true)
  })
})
