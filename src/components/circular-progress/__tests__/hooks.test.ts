/*
 * @Author: czy0729
 * @Date: 2026-12-14 05:45:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 07:30:00
 *
 * 进度弧过渡 hook: 目标进队、首个目标直接到位、autoHide 的显隐时机
 */
import { Animated } from 'react-native'
import { act, renderHook } from '@testing-library/react-native'
import { COMPLETE_DURATION, INDETERMINATE_PERCENT, SEGMENT_DURATION } from '../ds'
import { useProgressTransition } from '../hooks'

import type { UseProgressTransitionOptions } from '../types'

// @utils/hooks 的 barrel 会拉入 reanimated (jest 下无法加载), 只取 useSpin 用到的 useActive
jest.mock('@utils/hooks', () => ({
  useActive: () => true
}))

// 仓库的 react-native 替身不含 Animated: 补一个带监听的最小 Value, timing 由用例控制推进
function mockReactNative() {
  let nextId = 0

  class Value {
    private listeners = new Map<string, (state: { value: number }) => void>()

    constructor(private value: number = 0) {}

    setValue(next: number) {
      this.value = next
      this.listeners.forEach(listener => listener({ value: next }))
    }

    addListener(listener: (state: { value: number }) => void) {
      const id = String(nextId++)
      this.listeners.set(id, listener)
      return id
    }

    removeListener(id: string) {
      this.listeners.delete(id)
    }

    interpolate() {
      return { __getValue: () => this.value }
    }
  }

  return {
    ...jest.requireActual('react-native'),
    Animated: { Value, timing: jest.fn(), loop: jest.fn() },
    Easing: { linear: 'linear', quad: 'quad', inOut: () => 'inOut' }
  }
}

jest.mock('react-native', () => mockReactNative())

type Segment = {
  toValue: number
  duration: number

  /** 结束本段 */
  finish: (finished: boolean) => void

  /** 是否被打断 */
  stopped: boolean
}

/** Animated.timing 替身: start 时直接写到位, 结束回调由用例触发 */
function mockTiming() {
  const segments: Segment[] = []
  jest.mocked(Animated.timing).mockImplementation((value, config) => {
    const segment: Segment = {
      toValue: config.toValue as number,
      duration: config.duration as number,
      finish: () => {},
      stopped: false
    }

    return {
      start: callback => {
        // 逐帧推进依赖 rAF, 这里只验证进队与显隐的衔接
        ;(value as Animated.Value).setValue(segment.toValue)
        segment.finish = finished => callback({ finished })
        segments.push(segment)
      },
      stop: () => {
        segment.stopped = true
        segment.finish(false)
      }
    } as unknown as Animated.CompositeAnimation
  })

  return segments
}

describe('useProgressTransition', () => {
  let segments: Segment[]

  beforeEach(() => {
    segments = mockTiming()
  })

  afterEach(() => {
    jest.mocked(Animated.timing).mockReset()
  })

  /** 以空闲态 (100) 挂载, setPercent 推进目标 */
  function renderTransition(autoHide: boolean, showText: boolean = false) {
    const options = { autoHide, showText, circumference: 100 }
    const { result, rerender, unmount } = renderHook(
      (props: UseProgressTransitionOptions) => useProgressTransition(props),
      { initialProps: { ...options, percent: 100 } }
    )

    return {
      result,
      unmount,
      setPercent: (percent: number | null) =>
        act(() => {
          rerender({ ...options, percent })
        })
    }
  }

  it('autoHide 下空闲挂载 (目标 100) 不渲染, 且不起过渡', () => {
    const { result } = renderTransition(true)

    expect(result.current.hidden).toBe(true)
    expect(segments).toHaveLength(0)
  })

  it('autoHide 下低于 100% 的目标使其显示, 走满 100% 并静止后重新隐藏', () => {
    const { result, setPercent } = renderTransition(true)

    // 刷新开始: 回到 0, 立即显示
    setPercent(0)

    expect(result.current.hidden).toBe(false)
    expect(segments).toHaveLength(0)

    setPercent(40)

    expect(segments[0]).toMatchObject({ toValue: 40, duration: SEGMENT_DURATION })

    // 播放中到 100: 合并为下一段, 收尾段固定 COMPLETE_DURATION
    setPercent(100)

    expect(segments).toHaveLength(1)

    act(() => {
      segments[0].finish(true)
    })

    expect(segments[1]).toMatchObject({ toValue: 100, duration: COMPLETE_DURATION })
    expect(result.current.hidden).toBe(false)

    act(() => {
      segments[1].finish(true)
    })

    expect(result.current.hidden).toBe(true)
  })

  it('运行期开启 autoHide 时, 低于 100% 的环不会消失', () => {
    const options = { percent: 40, showText: false, circumference: 100 }
    const { result, rerender } = renderHook(
      (props: UseProgressTransitionOptions) => useProgressTransition(props),
      { initialProps: { ...options, autoHide: false } }
    )

    act(() => {
      rerender({ ...options, autoHide: true })
    })

    expect(result.current.hidden).toBe(false)
  })

  it('未开 autoHide 时走满 100% 也不隐藏', () => {
    const { result, setPercent } = renderTransition(false)

    expect(result.current.hidden).toBe(false)

    setPercent(20)
    setPercent(100)

    act(() => {
      segments[0].finish(true)
    })

    expect(result.current.hidden).toBe(false)
  })

  it('以非 0 的 percent 挂载时首帧即为目标值', () => {
    const firstRender: number[] = []
    renderHook(() => {
      const transition = useProgressTransition({ percent: 40, showText: true, circumference: 100 })
      if (!firstRender.length) firstRender.push(transition.displayPercent)
      return transition
    })

    expect(firstRender).toEqual([40])
  })

  it('首个目标直接到位, 之后的变化进队过渡, 数字随弧走', () => {
    const { result, setPercent } = renderTransition(false, true)

    setPercent(10)

    expect(result.current.displayPercent).toBe(10)
    expect(segments).toHaveLength(0)

    setPercent(30)

    expect(segments[0]).toMatchObject({ toValue: 30, duration: SEGMENT_DURATION })
    expect(result.current.displayPercent).toBe(30)
  })

  it('目标为 null (不确定态) 时跳到四分之一弧, 不起过渡', () => {
    const { result, setPercent } = renderTransition(false, true)

    setPercent(50)
    setPercent(null)

    expect(result.current.displayPercent).toBe(INDETERMINATE_PERCENT)
    expect(segments).toHaveLength(0)
  })

  it('[问题] 卸载时打断播放中的过渡', () => {
    const { setPercent, unmount } = renderTransition(false)

    setPercent(20)
    setPercent(60)
    unmount()

    expect(segments[0].stopped).toBe(true)
  })
})
