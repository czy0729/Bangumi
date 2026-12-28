/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * InView 激活、布局与订阅生命周期
 */
import { View } from 'react-native'
import { autorun, observable, runInAction } from 'mobx'
import { useStore } from '@stores'
import { act, fireEvent, render } from '@testing-library/react-native'
import { useInViewVisible } from '../../in-view/context'
import Active, { InView as Named } from '../active'
import InView from '../index'
import { InView as Lazy } from '../index.lazy'
import { waitForY } from '../queue'

import type { Viewport } from '../types'

jest.mock('react-native', () => ({ ...jest.requireActual('react-native'), View: 'View' }))
jest.mock('@constants', () => ({ WEB: false }))
jest.mock('@src/config', () => ({ INVIEW_SHOW: false }))
jest.mock('@stores', () => ({ useStore: jest.fn() }))
jest.mock('../../flex', () => ({ Flex: 'Flex' }))
jest.mock('../../in-view/log', () => 'Log')
jest.mock('mobx', () => {
  const mobx = jest.requireActual('mobx')
  return { ...mobx, autorun: jest.fn(mobx.autorun) }
})

function scroll(state: Viewport, bottom: number) {
  act(() => {
    runInAction(() => {
      state.visibleBottom = bottom
    })
  })
}

function ImageProbe() {
  return <View testID={useInViewVisible() ? 'loaded' : 'placeholder'} />
}

describe('InView V2', () => {
  const useStoreMock = useStore as jest.Mock
  const observe = autorun as jest.Mock

  beforeEach(() => {
    useStoreMock.mockReset()
    observe.mockClear()
  })

  it('普通入口导出同一组件，懒加载前即可计算多列坐标', () => {
    expect(Named).toBe(Active)
    expect(Lazy.y).toBe(Active.y)
    expect(Lazy.y(5, 80, 20, 3)).toBe(180)
  })

  it('同页共享订阅，乱序注册和同坐标取消互不影响，清空后释放', () => {
    const state = observable({ visibleBottom: 0 })
    const other = observable({ visibleBottom: 0 })
    const events: number[] = []
    waitForY(state, 300, () => events.push(3))
    waitForY(state, 100, () => events.push(1))
    const cancel = waitForY(state, 200, () => events.push(-1))
    waitForY(state, 200, () => events.push(2))
    expect(observe).toHaveBeenCalledTimes(1)
    const stop = waitForY(other, 100, () => events.push(4))
    expect(observe).toHaveBeenCalledTimes(2)
    cancel()
    scroll(state, 200)
    expect(events).toEqual([1, 2])
    scroll(state, 500)
    expect(events).toEqual([1, 2, 3])
    stop()
    scroll(other, 150)
    expect(events).toEqual([1, 2, 3])
    waitForY(state, 600, () => events.push(6))()
    waitForY(other, 600, () => events.push(7))()
    expect(observe).toHaveBeenCalledTimes(4)
  })

  it('重测后以最新位置激活，常驻子树复用图片上下文且回滚不隐藏', () => {
    const state = observable({ visibleBottom: 100 })
    useStoreMock.mockReturnValue({ $: { state } })
    const onLayout = jest.fn()
    const view = render(
      <InView keepMounted testID='block' onLayout={onLayout}>
        <ImageProbe />
      </InView>
    )
    const layout = (y: number) =>
      fireEvent(view.getByTestId('block'), 'layout', { nativeEvent: { layout: { y } } })
    const placeholder = view.getByTestId('placeholder')
    layout(150)
    layout(300)
    expect(onLayout).toHaveBeenCalledTimes(2)
    scroll(state, 200)
    expect(view.getByTestId('placeholder')).toBe(placeholder)
    scroll(state, 300)
    expect(view.getByTestId('loaded')).toBe(placeholder)
    scroll(state, 0)
    expect(view.getByTestId('loaded')).toBe(placeholder)
  })

  it('预测位置变化时撤销旧等待，已越线立即挂载并透传布局事件', () => {
    const state = observable({ visibleBottom: 100 })
    useStoreMock.mockReturnValue({ $: { state } })
    const onLayout = jest.fn()
    const item = (y: number) => (
      <InView testID='box' y={y} onLayout={onLayout}>
        <View testID='content' />
      </InView>
    )
    const view = render(item(200))
    view.rerender(item(400))
    fireEvent(view.getByTestId('box'), 'layout', { nativeEvent: { layout: { y: 0 } } })
    expect(onLayout).toHaveBeenCalledTimes(1)
    scroll(state, 250)
    expect(view.queryByTestId('content')).toBeNull()
    view.rerender(item(250))
    expect(view.getByTestId('content')).toBeTruthy()
  })

  it('首批直出不订阅，嵌套常驻区块等待外层激活', () => {
    const state = observable({ visibleBottom: 100 })
    useStoreMock.mockReturnValue({ $: { state } })
    const view = render(
      <InView index={0} y={500}>
        <View testID='first' />
      </InView>
    )
    expect(view.getByTestId('first')).toBeTruthy()
    expect(observe).not.toHaveBeenCalled()
    view.rerender(
      <InView keepMounted y={500}>
        <InView keepMounted y={50}>
          <ImageProbe />
        </InView>
      </InView>
    )
    expect(view.getByTestId('placeholder')).toBeTruthy()
    scroll(state, 500)
    expect(view.getByTestId('loaded')).toBeTruthy()
  })
})
