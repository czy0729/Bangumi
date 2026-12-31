/*
 * @Author: czy0729
 * @Date: 2026-12-28 02:16:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 02:16:00
 *
 * 面板关闭互斥与重新展开
 */
import { act, renderHook } from '@testing-library/react-native'
import { scrollTo, useAnimatedRef, useSharedValue } from 'react-native-reanimated'
import type { ScrollViewInstance } from '@types'
import { feedback, isAnimationDisabled, timing } from '@utils'
import { useActionSheet } from '../hooks'
import { useSheetPan } from '../scroll/hooks'

import type { LayoutChangeEvent } from 'react-native'

const mockFocused = jest.fn()
let mockBack: () => boolean

jest.mock('@react-navigation/native', () => ({
  NavigationContext: require('react').createContext({ isFocused: () => mockFocused() })
}))
let mockStart: (event: { translationY: number }) => void
let mockUpdate: typeof mockStart
let mockFinalize: (event: { velocityY: number }, success: boolean) => void

jest.mock('react-native-gesture-handler', () => ({
  Gesture: {
    Native: jest.fn(),
    Simultaneous: jest.fn(),
    Pan: () => ({
      activeOffsetY() {
        return this
      },
      failOffsetX() {
        return this
      },
      onStart(fn: typeof mockStart) {
        mockStart = fn
        return this
      },
      onUpdate(fn: typeof mockUpdate) {
        mockUpdate = fn
        return this
      },
      onFinalize(fn: typeof mockFinalize) {
        mockFinalize = fn
        return this
      }
    })
  }
}))
jest.mock('react-native-reanimated', () => ({
  cancelAnimation: jest.fn(),
  scrollTo: jest.fn(),
  useAnimatedRef: jest.fn(() => ({})),
  Easing: { in: jest.fn(), out: jest.fn() },
  useAnimatedStyle: (style: () => unknown) => style(),
  useSharedValue: (value: number) => require('react').useRef({ value }).current,
  withSpring: (value: number) => value
}))
jest.mock('@utils/hooks', () => ({
  useStableFn: jest.requireActual('@utils/hooks/useStableFn').default,
  useBackHandler: (fn: () => boolean) => {
    mockBack = fn
  }
}))
let mockAndroid = false
jest.mock('@constants', () => ({
  get ANDROID() {
    return mockAndroid
  },
  get IOS() {
    return !mockAndroid
  },
  WEB: false
}))
jest.mock('@stores', () => ({
  _: {
    window: { height: 800 },
    device: () => 1,
    web: () => 0.88,
    select: () => 'white'
  }
}))
jest.mock('@utils', () => ({
  feedback: jest.fn(),
  isAnimationDisabled: jest.fn(),
  timing: jest.fn(),
  scheduleOnRN: (fn: (...args: unknown[]) => void, ...args: unknown[]) => fn(...args)
}))

describe('useSheetPan', () => {
  function setupPan(handle: boolean = false) {
    jest.mocked(isAnimationDisabled).mockReset().mockReturnValue(false)
    jest.mocked(feedback).mockReset()
    jest.mocked(scrollTo).mockClear()
    const dismiss = jest.fn()
    const { result } = renderHook(() => {
      const scrollY = useSharedValue(100)
      const position = useSharedValue(0)
      const session = useSharedValue(1)
      const scrollRef = useAnimatedRef<ScrollViewInstance>()
      const { locked } = useSheetPan(
        { position, session, height: 480, dismiss },
        handle ? undefined : scrollY,
        handle ? undefined : scrollRef
      )
      return { scrollY, scrollRef, position, locked }
    })
    return { ...result.current, dismiss }
  }

  it('把手从展开动画当前位置接管，未越过实际拖动阈值时复位', () => {
    const { position, dismiss } = setupPan(true)
    position.value = 0.5
    mockStart({ translationY: 8 })
    mockUpdate({ translationY: 48 })
    expect(position.value * 480).toBeCloseTo(280)
    mockFinalize({ velocityY: 0 }, true)
    expect(position.value).toBe(0)
    expect(dismiss).not.toHaveBeenCalled()
  })

  it('连续下拉回顶后只移动剩余距离，反向推回后释放滚动', () => {
    const { scrollY, position, locked, dismiss } = setupPan()
    mockStart({ translationY: 8 })
    scrollY.value = 40
    mockUpdate({ translationY: 68 })
    expect(position.value).toBe(0)
    scrollY.value = 0
    mockUpdate({ translationY: 118 })
    expect(position.value * 480).toBeCloseTo(10)
    expect(locked.value).toBe(true)
    mockUpdate({ translationY: 240 })
    mockUpdate({ translationY: 200 })
    mockUpdate({ translationY: 260 })
    expect(feedback).toHaveBeenCalledTimes(1)
    mockUpdate({ translationY: 90 })
    expect(scrollTo).toHaveBeenCalledWith(expect.anything(), 0, expect.closeTo(18), false)
    expect(position.value).toBe(0)
    expect(locked.value).toBe(false)
    mockFinalize({ velocityY: 1200 }, true)
    expect(dismiss).not.toHaveBeenCalled()
  })

  it('列表未到顶不接管展开动画，也不使用列表甩动速度关闭', () => {
    const { position, dismiss } = setupPan()
    position.value = 0.6
    mockStart({ translationY: 8 })
    mockUpdate({ translationY: 40 })
    mockFinalize({ velocityY: 1500 }, true)
    expect(position.value).toBe(0.6)
    expect(dismiss).not.toHaveBeenCalled()
  })

  it('取消后复位，再次快甩只关闭一次', () => {
    const { scrollY, position, dismiss } = setupPan()
    scrollY.value = 0
    mockStart({ translationY: 0 })
    mockUpdate({ translationY: 200 })
    mockFinalize({ velocityY: 1100 }, false)
    expect(position.value).toBe(0)
    expect(dismiss).not.toHaveBeenCalled()
    mockStart({ translationY: 0 })
    mockUpdate({ translationY: 60 })
    mockFinalize({ velocityY: 1100 }, true)
    expect(dismiss).toHaveBeenCalledWith(1, 1100)
    expect(dismiss).toHaveBeenCalledTimes(1)
  })
})

function setup(size: 'auto' | 'medium' | 'large' = 'auto', initialProps: boolean = true) {
  const onClose = jest.fn()
  const hook = renderHook((show: boolean) => useActionSheet({ show, onClose, size }), {
    initialProps
  })
  const layout = (height: number) =>
    act(() => {
      hook.result.current.handleLayout?.({
        nativeEvent: { layout: { height } }
      } as LayoutChangeEvent)
    })
  return { ...hook, onClose, layout }
}

describe('useActionSheet', () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  beforeEach(() => {
    mockAndroid = false
    mockFocused.mockReset().mockReturnValue(true)
    jest.mocked(isAnimationDisabled).mockReset().mockReturnValue(false)
    jest
      .mocked(timing)
      .mockReset()
      .mockImplementation(value => value)
  })

  it('按钮、手势、返回键与外部关闭只收尾一次', () => {
    const { result, rerender, onClose } = setup()
    const { motion, handleClose } = result.current
    const id = motion.session.value
    act(() => {
      handleClose()
      motion.dismiss(id, 1000)
      expect(mockBack()).toBe(false)
    })
    rerender(false)
    expect(result.current.closing).toBe(true)
    expect(timing).toHaveBeenCalledTimes(1)
    const finish = jest.mocked(timing).mock.calls[0][2]
    act(() => {
      finish(true)
      finish(true)
    })
    expect(result.current.showValue).toBe(false)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('重新展开后丢弃旧手势和迟到的关闭回调', () => {
    const { result, rerender, onClose } = setup()
    const id = result.current.motion.session.value
    rerender(false)
    rerender(true)
    act(() => result.current.motion.dismiss(id, 1200))
    expect(result.current.closing).toBe(false)
    rerender(false)
    act(() => jest.mocked(timing).mock.calls[0][2](true))
    expect(result.current.showValue).toBe(true)
    expect(onClose).not.toHaveBeenCalled()
    act(() => jest.mocked(timing).mock.calls[1][2](true))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('失焦不抢返回键，禁用动画时同步关闭', () => {
    jest.mocked(isAnimationDisabled).mockReturnValue(true)
    const { result, onClose } = setup()
    mockFocused.mockReturnValue(false)
    expect(mockBack()).toBe(false)
    mockFocused.mockReturnValue(true)
    act(() => {
      expect(mockBack()).toBe(true)
    })
    expect(timing).not.toHaveBeenCalled()
    expect(result.current.showValue).toBe(false)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it.each(['auto', 'medium'] as const)(
    'Android 首次布局后展开，后续布局不打断拖动 (size=%s)',
    size => {
      mockAndroid = true
      const { result, rerender, layout } = setup(size, false)
      rerender(true)
      const { position } = result.current.motion
      layout(0)
      expect(position.value).toBe(1)
      layout(216)
      expect(position.value).toBe(0)
      expect(result.current.motion.height).toBe(size === 'auto' ? 200 : 480)
      position.value = 0.4
      layout(300)
      expect(position.value).toBe(0.4)
      rerender(false)
      rerender(true)
      expect(position.value).toBe(0)
      rerender(false)
      const calls = jest.mocked(timing).mock.calls
      const close = calls[calls.length - 1][2]
      act(() => close?.(true))
      rerender(true)
      expect(position.value).toBe(1)
      layout(216)
      expect(position.value).toBe(0)
    }
  )

  it('Android 布局事件缺失或高度为零时超时兜底展开', () => {
    jest.useFakeTimers()
    mockAndroid = true
    const { result, layout } = setup()
    const { position } = result.current.motion
    layout(0)
    expect(position.value).toBe(1)
    act(() => {
      jest.advanceTimersByTime(500)
    })
    expect(position.value).toBe(0)
  })

  it('Android 首次布局前返回直接关闭，迟到的布局不再展开', () => {
    mockAndroid = true
    const { result, layout, onClose } = setup()
    act(() => {
      expect(mockBack()).toBe(true)
    })
    layout(216)
    expect(timing).not.toHaveBeenCalled()
    expect(result.current.motion.position.value).toBe(1)
    expect(result.current.showValue).toBe(false)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Auto 首次布局锁定高度，内容变化与再次布局不影响面板', () => {
    const { result, layout, rerender, onClose } = setup()
    layout(216)
    expect(result.current.motion.height).toBe(200)
    layout(640)
    expect(result.current.motion.height).toBe(200)
    rerender(false)
    act(() => jest.mocked(timing).mock.calls[0][2](true))
    expect(onClose).toHaveBeenCalledTimes(1)
    rerender(true)
    layout(300)
    expect(result.current.motion.height).toBe(284)
  })

  it('固定规格按窗口高度选择比例', () => {
    expect(setup('medium').result.current.motion.height).toBe(480)
    expect(setup('large').result.current.motion.height).toBe(640)
  })
})
