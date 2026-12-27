/*
 * @Author: czy0729
 * @Date: 2026-12-28 05:15:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 05:15:00
 *
 * 评分首次定位、手势预览与提交时序
 */
import { act, renderHook } from '@testing-library/react-native'
import { feedback, isAnimationDisabled, timing } from '@utils'
import { CELL_WIDTH } from '../ds'
import { useStarGroup } from '../hooks'

import type { GestureResponderEvent } from 'react-native'

jest.mock('react-native-reanimated', () => ({
  useSharedValue: (value: number) => jest.requireActual('react').useRef({ value }).current,
  useAnimatedStyle: (read: () => unknown) => read()
}))
jest.mock('@utils', () => ({
  feedback: jest.fn(),
  isAnimationDisabled: jest.fn(),
  timing: jest.fn((value: number) => value)
}))

function touch(cell: number, timestamp: number = 0, locationY: number = 10) {
  return {
    nativeEvent: { locationX: cell * CELL_WIDTH, locationY, timestamp }
  } as GestureResponderEvent
}

function render(value: number = 0) {
  const onChange = jest.fn()
  const { result, rerender } = renderHook(
    (score: number) => useStarGroup({ value: score, onChange }),
    {
      initialProps: value
    }
  )
  const tap = (cell: number) => {
    result.current.handleGrant(touch(cell))
    result.current.handleRelease(touch(cell))
  }
  return { result, rerender, onChange, tap }
}

describe('useStarGroup', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.mocked(isAnimationDisabled).mockReturnValue(false)
  })

  it('首次和外部回填直接定位，不触发动画和提交', () => {
    const { result, rerender, onChange } = render(7)
    expect(result.current.fill.value).toBe(7)
    rerender(3)
    expect(result.current.current).toBe(3)
    expect(result.current.fill.value).toBe(3)
    expect(result.current.landing.value).toBe(0)
    expect(timing).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('按住时仅压下目标星，取消后还原，不改动已提交分数', () => {
    const { result, onChange } = render(8)
    act(() => result.current.handleGrant(touch(1.1)))
    expect(result.current.press.value).toBe(1)
    expect(result.current.landing.value).toBe(2)
    expect(result.current.current).toBe(8)
    act(() => result.current.reset())
    expect(result.current.landing.value).toBe(0)
    expect(result.current.press.value).toBe(0)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('快速连点按上次提交值计算，立即回调，父级回写保留落点', () => {
    const { result, rerender, onChange, tap } = render()
    act(() => {
      tap(3.2)
      tap(3.2)
    })
    expect(onChange.mock.calls).toEqual([[8], [7]])
    rerender(7)
    expect(result.current.landing.value).toBe(4)
    expect(result.current.current).toBe(7)
    expect(result.current.scoreStyle).not.toHaveProperty('transform')
    expect(feedback).not.toHaveBeenCalled()
    act(() => result.current.clear())
    expect(onChange).toHaveBeenLastCalledWith(0)
    expect(result.current.landing.value).toBe(0)
    expect(result.current.fill.value).toBe(0)
  })

  it('滑动只预览，快速经过整星限制震动，松手按最终坐标提交一次', () => {
    const { result, onChange } = render(3)
    act(() => {
      result.current.handleGrant(touch(0.1))
      result.current.handleMove(touch(1.6, 100))
      result.current.handleMove(touch(2.6, 125))
      result.current.handleMove(touch(3.1, 150))
    })
    expect(result.current.current).toBe(7)
    expect(result.current.fill.value).toBe(7)
    expect(result.current.landing.value).toBe(0)
    expect(onChange).not.toHaveBeenCalled()
    expect(feedback).toHaveBeenCalledTimes(1)
    act(() => {
      result.current.handleRelease(touch(4.1, 175))
      result.current.handleRelease(touch(4.1, 175))
    })
    expect(onChange.mock.calls).toEqual([[9]])
    expect(result.current.landing.value).toBe(5)
  })

  it('取消恢复提交值，外部回填打断拖动后松手不提交旧值', () => {
    const { result, rerender, onChange } = render(8)
    const slide = () => {
      result.current.handleGrant(touch(3.9))
      result.current.handleMove(touch(1.1))
    }
    act(slide)
    expect(result.current.current).toBe(3)
    act(() => result.current.reset())
    expect(result.current.current).toBe(8)
    expect(result.current.fill.value).toBe(8)
    act(slide)
    rerender(4)
    act(() => result.current.handleRelease(touch(1.1)))
    expect(result.current.current).toBe(4)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('纵向移动不触发点击，轻微抖动仍按起点点击', () => {
    const { result, onChange } = render()
    act(() => {
      result.current.handleGrant(touch(1.9))
      result.current.handleMove(touch(2, 50, 35))
      result.current.handleRelease(touch(2, 90, 35))
      result.current.handleGrant(touch(1.95))
      result.current.handleRelease(touch(2.05))
    })
    expect(onChange.mock.calls).toEqual([[4]])
  })

  it('系统禁动效时点击和拖动直接定位', () => {
    jest.mocked(isAnimationDisabled).mockReturnValue(true)
    const { result, onChange, tap } = render()
    act(() => {
      tap(2.3)
      result.current.handleGrant(touch(2.3))
      result.current.handleMove(touch(1.2))
      result.current.handleRelease(touch(1.2))
    })
    expect(result.current.fill.value).toBe(3)
    expect(result.current.landing.value).toBe(0)
    expect(timing).not.toHaveBeenCalled()
    expect(onChange.mock.calls).toEqual([[6], [3]])
  })
})
