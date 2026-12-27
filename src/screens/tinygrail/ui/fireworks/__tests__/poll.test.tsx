/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 */
import { act, render, renderHook } from '@testing-library/react-native'
import { systemStore, tinygrailStore } from '@stores'
import { useAppState } from '@utils/hooks'
import { feedback } from '@utils/ui'
import GrailFireworks from '..'
import { playFireworks, stopFireworks } from '../api'
import { useFireworks } from '../hooks'
import { ASCENT, createShow, GOLD } from '../ds'
import { useRefineFireworks, useSvgFireworks } from '../svg/hooks'
import { BLOOM, DURATION } from '../svg/ds'

jest.mock('react-native', () => ({
  ...jest.requireActual<typeof import('react-native')>('react-native'),
  Animated: {
    Value: jest.fn(),
    timing: () => ({ start: jest.fn(), stop: jest.fn() })
  },
  Easing: { linear: jest.fn() }
}))
jest.mock('@constants', () => ({ USE_NATIVE_DRIVER: false }))

jest.mock('mobx-react', () => ({ observer: (component: unknown) => component }))
jest.mock('@stores', () => ({
  systemStore: { setting: { tinygrailFireworks: true } },
  tinygrailStore: { fetchStarLogPage: jest.fn().mockResolvedValue([]) }
}))
jest.mock('@utils/hooks', () => ({
  useAppState: jest.fn().mockReturnValue(true),
  useStableFn: jest.requireActual<typeof import('@utils/hooks/useStableFn')>(
    '@utils/hooks/useStableFn'
  ).default,
  useTimerBag: jest.requireActual<typeof import('@utils/hooks/useTimerBag')>(
    '@utils/hooks/useTimerBag'
  ).default
}))
jest.mock('../api', () => ({ playFireworks: jest.fn(), stopFireworks: jest.fn() }))
jest.mock('@utils/ui', () => ({ feedback: jest.fn() }))

describe('useRefineFireworks', () => {
  const receipt = { Outcome: 1, FinalLevel: 15 } as const

  afterEach(() => {
    systemStore.setting.tinygrailFireworks = true
    jest.mocked(useAppState).mockReturnValue(true)
  })

  it('全局烟花关闭时弹窗仍在揭晓时播放一次，结束后不补放', () => {
    systemStore.setting.tinygrailFireworks = false
    const { result, unmount } = renderHook(() => useRefineFireworks(receipt, true))
    expect(result.current.revealed).toBe(false)
    expect(result.current.playing).toBe(false)
    act(() => result.current.onReveal())
    expect(result.current.revealed).toBe(true)
    expect(result.current.playing).toBe(true)
    act(() => result.current.onFinish())
    act(() => result.current.onReveal())
    expect(result.current.playing).toBe(false)
    unmount()
  })

  it('静态结算直接显示，临时打开动画也不补放', () => {
    const { result, rerender, unmount } = renderHook(
      (animated: boolean) => useRefineFireworks(receipt, animated),
      { initialProps: false }
    )
    expect(result.current.revealed).toBe(true)
    rerender(true)
    act(() => result.current.onReveal())
    expect(result.current.playing).toBe(false)
    unmount()
  })

  it('进入后台时结束烟花，回到前台保留回执', () => {
    const { result, rerender, unmount } = renderHook(() => useRefineFireworks(receipt, true))
    act(() => result.current.onReveal())
    jest.mocked(useAppState).mockReturnValue(false)
    rerender(undefined)
    expect(result.current.playing).toBe(false)
    jest.mocked(useAppState).mockReturnValue(true)
    rerender(undefined)
    expect(result.current.playing).toBe(false)
    expect(result.current.revealed).toBe(true)
    unmount()
  })
})

describe('useFireworks', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.mocked(feedback).mockClear()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('经典版五朵错峰绽放，四种配色后金色压轴，震动跟随爆点', () => {
    const onFinish = jest.fn()
    const { result, unmount } = renderHook(() => useSvgFireworks(onFinish))
    const { bursts } = result.current
    expect(bursts).toHaveLength(5)
    expect(new Set(bursts.slice(0, 4).map(item => item.color)).size).toBe(4)
    expect(bursts[4].color).toBe(GOLD)
    expect(bursts[4].delay + ASCENT + BLOOM).toBe(DURATION)
    let elapsed = 0
    bursts.forEach(({ delay }, index) => {
      const start = delay + ASCENT
      jest.advanceTimersByTime(start - elapsed - 1)
      expect(feedback).toHaveBeenCalledTimes(index)
      jest.advanceTimersByTime(1)
      expect(feedback).toHaveBeenNthCalledWith(index + 1, index < 4)
      elapsed = start
    })
    unmount()
  })

  it('经典版提前退出时取消剩余震动', () => {
    const { unmount } = renderHook(() => useSvgFireworks(jest.fn()))
    jest.advanceTimersByTime(ASCENT)
    unmount()
    jest.advanceTimersByTime(DURATION)
    expect(feedback).toHaveBeenCalledTimes(1)
  })

  it('只在画布爆开时震动一次，仅压轴使用较强反馈', () => {
    const show = createShow(() => 0.999)
    const onFinish = jest.fn()
    const { result, unmount } = renderHook(() => useFireworks({ show, onFinish }))
    const { receive } = result.current
    jest.advanceTimersByTime(show.duration)
    expect(feedback).not.toHaveBeenCalled()
    show.bursts.forEach((_, index) => {
      receive(`burst:${index}`)
      receive(`burst:${index}`)
      expect(feedback).toHaveBeenCalledTimes(index + 1)
      expect(feedback).toHaveBeenNthCalledWith(index + 1, index < show.bursts.length - 1)
    })
    receive('finish')
    expect(onFinish).toHaveBeenCalledTimes(1)
    unmount()
  })

  it('画布失去响应时释放播放锁，卸载后不再触发回调', () => {
    const show = createShow()
    const onFinish = jest.fn()
    const first = renderHook(() => useFireworks({ show, onFinish }))
    const { receive } = first.result.current
    first.unmount()
    receive('burst:0')
    receive('finish')
    const second = renderHook(() => useFireworks({ show, onFinish }))
    jest.runOnlyPendingTimers()
    expect(onFinish).toHaveBeenCalledTimes(1)
    expect(feedback).not.toHaveBeenCalled()
    second.unmount()
  })
})

describe('GrailFireworks', () => {
  it('后台、关闭和离开时停止轮询，恢复后不补放', () => {
    jest.useFakeTimers()
    const view = render(<GrailFireworks />)
    const receive = (Id: number) => {
      const item = { Id, Type: 4, Amount: 15 }
      tinygrailStore.onStarLogs?.([item] as Parameters<typeof tinygrailStore.onStarLogs>[0])
    }
    const tick = () => {
      act(() => {
        jest.advanceTimersByTime(15000)
      })
    }

    try {
      receive(1)
      tick()
      receive(2)
      expect(playFireworks).toHaveBeenCalledTimes(1)
      expect(tinygrailStore.fetchStarLogPage).toHaveBeenCalledTimes(2)

      jest.mocked(useAppState).mockReturnValue(false)
      view.rerender(<GrailFireworks />)
      tick()
      expect(stopFireworks).toHaveBeenCalledTimes(1)
      expect(tinygrailStore.onStarLogs).toBeUndefined()
      expect(tinygrailStore.fetchStarLogPage).toHaveBeenCalledTimes(2)

      jest.mocked(useAppState).mockReturnValue(true)
      view.rerender(<GrailFireworks />)
      receive(3)
      expect(playFireworks).toHaveBeenCalledTimes(1)
      systemStore.setting.tinygrailFireworks = false
      view.rerender(<GrailFireworks />)
      tick()
      expect(tinygrailStore.onStarLogs).toBeUndefined()
      expect(tinygrailStore.fetchStarLogPage).toHaveBeenCalledTimes(3)

      systemStore.setting.tinygrailFireworks = true
      view.rerender(<GrailFireworks />)
      receive(4)
      expect(playFireworks).toHaveBeenCalledTimes(1)
      view.unmount()
      tick()
      expect(tinygrailStore.fetchStarLogPage).toHaveBeenCalledTimes(4)
      expect(tinygrailStore.onStarLogs).toBeUndefined()
    } finally {
      jest.useRealTimers()
    }
  })
})
