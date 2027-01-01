/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 骨架屏共享动画与订阅生命周期
 */
import { AccessibilityInfo, Animated, AppState } from 'react-native'
import { act, renderHook } from '@testing-library/react-native'
import { SceneActiveContext } from '@utils/context'
import useNavigation from '@utils/hooks/useNavigation'
import { useSkeletonScroll } from '../hooks'
import { useShimmerAnimation } from '../shimmer/hooks'

import type { ScrollEvent } from '@types'

jest.mock('@utils/throttle', () => jest.requireActual('@utils/throttle/timer'))

jest.mock('@utils/hooks/useNavigation', () => jest.fn())
jest.mock('react-native', () => ({
  ...jest.requireActual('react-native'),
  Animated: {
    Value: jest.fn(() => ({ interpolate: jest.fn(config => config) })),
    timing: jest.fn(),
    loop: jest.fn(() => ({ start: jest.fn(), stop: jest.fn() }))
  },
  AppState: { currentState: 'active', addEventListener: jest.fn(() => ({ remove: jest.fn() })) },
  AccessibilityInfo: {
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
    isReduceMotionEnabled: jest.fn()
  }
}))

function createPage(focused: boolean = true) {
  const events = new Map<string, () => void>()
  return {
    isFocused: () => focused,
    addListener: jest.fn((name: string, callback: () => void) => {
      events.set(name, callback)
      return () => events.delete(name)
    }),
    events
  }
}

const query = AccessibilityInfo.isReduceMotionEnabled as jest.Mock
const motion = AccessibilityInfo.addEventListener as jest.Mock
const app = AppState.addEventListener as jest.Mock
const loop = (index: number) => (Animated.loop as jest.Mock).mock.results[index].value
const mount = (width: number, duration: number = 1600) =>
  renderHook((size: number) => useShimmerAnimation(size, duration), { initialProps: width })

beforeEach(() => {
  jest.clearAllMocks()
  query.mockReset().mockResolvedValue(false)
  ;(useNavigation as jest.Mock).mockReset().mockReturnValue(createPage())
})

describe('useSkeletonScroll', () => {
  it('只暂停快速滚动的列表，连续滚动延后恢复且透传原事件', () => {
    jest.useFakeTimers()
    try {
      const onScroll = jest.fn()
      const { result } = renderHook(() => useSkeletonScroll(onScroll))
      const other = renderHook(() => useSkeletonScroll())
      const scroll = (timeStamp: number, y: number) => {
        const event = { timeStamp, nativeEvent: { contentOffset: { y } } } as ScrollEvent
        act(() => result.current.handleScroll(event))
        expect(onScroll).toHaveBeenLastCalledWith(event)
      }
      scroll(10, 0)
      scroll(26, 4)
      expect(result.current.motion.paused).toBe(false)
      scroll(42, 40)
      expect(result.current.motion.paused).toBe(true)
      expect(other.result.current.motion.paused).toBe(false)
      act(() => jest.advanceTimersByTime(100))
      scroll(142, -80)
      act(() => jest.advanceTimersByTime(159))
      expect(result.current.motion.paused).toBe(true)
      act(() => jest.advanceTimersByTime(1))
      expect(result.current.motion.paused).toBe(false)
    } finally {
      jest.useRealTimers()
    }
  })
})

describe('useShimmerAnimation', () => {
  it('单个骨架首帧已有扫光样式, 查询返回只启动动画而不再渲染', async () => {
    let resolve: (reduced: boolean) => void
    query.mockReturnValueOnce(new Promise<boolean>(done => (resolve = done)))
    const render = jest.fn()
    const { result } = renderHook(() => {
      render()
      return useShimmerAnimation(60, 1600)
    })
    const first = result.current
    expect(first).not.toBeNull()
    expect(Animated.loop).not.toHaveBeenCalled()
    await act(async () => resolve(false))
    expect(loop(0).start).toHaveBeenCalledTimes(1)
    expect(result.current).toBe(first)
    expect(render).toHaveBeenCalledTimes(1)
  })

  it('同页 30 个骨架共享原生循环和监听, 最后一个卸载才释放', async () => {
    const page = createPage()
    ;(useNavigation as jest.Mock).mockReturnValue(page)
    const items = Array.from({ length: 30 }, (_, i) => mount(40 + i))
    await act(async () => {})
    expect(query).toHaveBeenCalledTimes(1)
    expect(motion).toHaveBeenCalledTimes(1)
    expect(app).toHaveBeenCalledTimes(1)
    expect(page.addListener).toHaveBeenCalledTimes(2)
    expect(Animated.Value).toHaveBeenCalledTimes(1)
    expect(Animated.loop).toHaveBeenCalledTimes(1)
    expect(loop(0).start).toHaveBeenCalledTimes(1)
    expect(Animated.timing).toHaveBeenCalledWith(expect.anything(), {
      duration: 1600,
      toValue: 1,
      useNativeDriver: true,
      isInteraction: false
    })
    expect(items[0].result.current.transform[0].translateX).toMatchObject({ outputRange: [-40, 40] })
    items[1].rerender(80)
    expect(items[1].result.current.transform[0].translateX).toMatchObject({ outputRange: [-80, 80] })
    items.slice(0, -1).forEach(item => item.unmount())
    expect(loop(0).stop).not.toHaveBeenCalled()
    expect(page.events.size).toBe(2)
    items[29].unmount()
    expect(loop(0).stop).toHaveBeenCalledTimes(1)
    expect(page.events.size).toBe(0)
    expect(motion.mock.results[0].value.remove).toHaveBeenCalledTimes(1)
    expect(app.mock.results[0].value.remove).toHaveBeenCalledTimes(1)
  })

  it('不同周期独立启停, 切换到已有周期不重复启动', async () => {
    const first = mount(40)
    await act(async () => {})
    const second = renderHook((ms: number) => useShimmerAnimation(50, ms), { initialProps: 800 })
    expect(Animated.loop).toHaveBeenCalledTimes(2)
    second.rerender(1600)
    expect(loop(1).stop).toHaveBeenCalledTimes(1)
    expect(Animated.loop).toHaveBeenCalledTimes(2)
    first.unmount()
    expect(loop(0).stop).not.toHaveBeenCalled()
    second.unmount()
    expect(loop(0).stop).toHaveBeenCalledTimes(1)
  })

  it('同一批渲染多个周期各自预建进度值且首帧不重建', async () => {
    let calls = 0
    const { result } = renderHook(() => {
      calls++
      return [useShimmerAnimation(40, 1600), useShimmerAnimation(50, 800)]
    })
    expect(result.current[0]).not.toBeNull()
    expect(result.current[1]).not.toBeNull()
    expect(Animated.Value).toHaveBeenCalledTimes(2)
    expect(calls).toBe(1)
    await act(async () => {})
    expect(Animated.loop).toHaveBeenCalledTimes(2)
    expect(calls).toBe(1)
    expect(result.current[0].transform[0].translateX).toMatchObject({ outputRange: [-40, 40] })
    expect(result.current[1].transform[0].translateX).toMatchObject({ outputRange: [-50, 50] })
  })

  it('页面失焦仅移除本页扫光, 后台与减少动态效果停用全部动画', async () => {
    const page = createPage(false)
    const other = createPage()
    const first = renderHook(() => {
      ;(useNavigation as jest.Mock).mockReturnValue(other)
      return useShimmerAnimation(50, 1600)
    })
    const second = renderHook(() => {
      ;(useNavigation as jest.Mock).mockReturnValue(page)
      return useShimmerAnimation(40, 1600)
    })
    await act(async () => {})
    expect(second.result.current).toBeNull()
    act(() => page.events.get('focus')())
    expect(second.result.current).not.toBeNull()
    act(() => page.events.get('blur')())
    expect(second.result.current).toBeNull()
    expect(first.result.current).not.toBeNull()
    expect(loop(0).stop).not.toHaveBeenCalled()
    act(() => app.mock.calls[0][1]('background'))
    expect(loop(0).stop).toHaveBeenCalledTimes(1)
    act(() => motion.mock.calls[0][1](true))
    act(() => app.mock.calls[0][1]('active'))
    expect(Animated.loop).toHaveBeenCalledTimes(1)
    act(() => motion.mock.calls[0][1](false))
    expect(Animated.loop).toHaveBeenCalledTimes(2)
    expect(second.result.current).toBeNull()
  })

  it('未聚焦的 Pager 场景不建立订阅', () => {
    const { result } = renderHook(() => useShimmerAnimation(40, 1600), {
      wrapper: ({ children }) => (
        <SceneActiveContext.Provider value={false}>{children}</SceneActiveContext.Provider>
      )
    })
    expect(result.current).toBeNull()
    expect(app).not.toHaveBeenCalled()
  })

  it('页面不派发焦点事件时, 新订阅按 navigation.isFocused() 校正焦点', async () => {
    let focused = true
    const page = {
      isFocused: () => focused,
      addListener: jest.fn(() => jest.fn()),
      events: new Map()
    }
    ;(useNavigation as jest.Mock).mockReturnValue(page)
    const first = mount(40)
    await act(async () => {})
    expect(first.result.current).not.toBeNull()
    focused = false
    const second = mount(50)
    expect(first.result.current).toBeNull()
    expect(second.result.current).toBeNull()
    focused = true
    const third = mount(60)
    expect(first.result.current).not.toBeNull()
    expect(second.result.current).not.toBeNull()
    expect(third.result.current).not.toBeNull()
  })

  it('卸载后重订阅沿用上次动态效果设置, 不等待查询返回', async () => {
    const setup = mount(40)
    await act(async () => {})
    setup.unmount()
    jest.clearAllMocks()

    let resolve: (reduced: boolean) => void
    query.mockReturnValueOnce(new Promise<boolean>(done => (resolve = done)))
    const second = mount(40)
    expect(second.result.current).not.toBeNull()
    expect(Animated.loop).toHaveBeenCalledTimes(1)
    expect(loop(0).start).toHaveBeenCalledTimes(1)
    await act(async () => resolve(true))
    expect(second.result.current).toBeNull()
  })

  it('迟到的初始查询不能覆盖减少动态效果事件或下一批订阅', async () => {
    query.mockResolvedValueOnce(false)
    const setup = mount(40)
    await act(async () => {})
    setup.unmount()
    jest.clearAllMocks()

    let resolve: (reduced: boolean) => void
    query.mockReturnValueOnce(new Promise<boolean>(done => (resolve = done)))
    const first = mount(40)
    act(() => motion.mock.calls[0][1](true))
    await act(async () => resolve(false))
    expect(first.result.current).toBeNull()
    first.unmount()
    query.mockReturnValueOnce(new Promise<boolean>(done => (resolve = done)))
    mount(50).unmount()
    query.mockResolvedValueOnce(true)
    const last = mount(60)
    await act(async () => {})
    await act(async () => resolve(false))
    expect(last.result.current).toBeNull()
    expect(Animated.loop).toHaveBeenCalledTimes(1)
  })
})
