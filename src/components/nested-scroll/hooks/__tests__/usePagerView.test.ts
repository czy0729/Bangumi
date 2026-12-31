/*
 * @Author: czy0729
 * @Date: 2026-12-31 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 12:00:00
 */
import React from 'react'
import { uiStore } from '@stores'
import { usePagerView } from '../usePagerView'

// 手写最小 harness (参考 tab-view/__tests__/hooks.test.ts); 该包无 TS 类型, requireActual 返回 any 规避
const TestRenderer = jest.requireActual('react-test-renderer')

// React 19 要求显式声明 act 测试环境, 否则 act 内状态更新不生效
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

function renderHook() {
  const result = { current: undefined as ReturnType<typeof usePagerView> }
  let renderer

  function Probe() {
    result.current = usePagerView({})
    return null
  }

  TestRenderer.act(() => {
    renderer = TestRenderer.create(React.createElement(Probe))
  })

  return {
    result,
    unmount: () => {
      TestRenderer.act(() => {
        renderer.unmount()
      })
    }
  }
}

function state(pageScrollState: 'idle' | 'dragging' | 'settling') {
  return {
    nativeEvent: { pageScrollState }
  } as any
}

describe('usePagerView', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    ;(uiStore.setScrolling as jest.Mock).mockClear()
  })

  afterEach(() => {
    TestRenderer.act(() => {
      jest.runAllTimers()
    })
    jest.useRealTimers()
    ;(uiStore.setScrolling as jest.Mock).mockClear()
  })

  it('横滑开始锁定点击，停稳 300ms 后释放同一个 owner', () => {
    const { result } = renderHook()

    TestRenderer.act(() => {
      result.current.onPageScrollStateChanged(state('dragging'))
    })
    expect(uiStore.setScrolling).toHaveBeenCalledTimes(1)
    expect(uiStore.setScrolling).toHaveBeenLastCalledWith(true, expect.any(Object))
    const owner = (uiStore.setScrolling as jest.Mock).mock.calls[0][1]

    TestRenderer.act(() => {
      result.current.onPageScrollStateChanged(state('settling'))
      result.current.onPageScrollStateChanged(state('idle'))
      jest.advanceTimersByTime(299)
    })
    expect(uiStore.setScrolling).toHaveBeenCalledTimes(1)

    TestRenderer.act(() => {
      jest.advanceTimersByTime(1)
    })
    expect(uiStore.setScrolling).toHaveBeenLastCalledWith(false, owner)
  })

  it('停稳后立即再次横滑，上一轮解锁计时不会提前放行', () => {
    const { result } = renderHook()

    TestRenderer.act(() => {
      result.current.onPageScrollStateChanged(state('dragging'))
      result.current.onPageScrollStateChanged(state('idle'))
      jest.advanceTimersByTime(299)
      result.current.onPageScrollStateChanged(state('dragging'))
      jest.advanceTimersByTime(1000)
    })
    expect(uiStore.setScrolling).toHaveBeenLastCalledWith(true, expect.any(Object))

    TestRenderer.act(() => {
      result.current.onPageScrollStateChanged(state('idle'))
      jest.advanceTimersByTime(300)
    })
    expect(uiStore.setScrolling).toHaveBeenLastCalledWith(false, expect.any(Object))
  })

  it('卸载时清理解锁计时并释放锁', () => {
    const { result, unmount } = renderHook()

    TestRenderer.act(() => {
      result.current.onPageScrollStateChanged(state('dragging'))
      result.current.onPageScrollStateChanged(state('idle'))
    })
    const owner = (uiStore.setScrolling as jest.Mock).mock.calls[0][1]
    unmount()
    expect(uiStore.setScrolling).toHaveBeenLastCalledWith(false, owner)

    TestRenderer.act(() => {
      jest.advanceTimersByTime(1000)
    })
    expect(uiStore.setScrolling).toHaveBeenCalledTimes(2)
  })
})
