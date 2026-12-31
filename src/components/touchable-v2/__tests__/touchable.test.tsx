/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 点击间隔、反馈透传和 Android 透明度
 */
import { render } from '@testing-library/react-native'
import { ACTIVE_OPACITY, CLICK_LOCK_MS } from '../../touchable/ds'
import Touchable from '../index'
import { TOUCH_MOVE_THRESHOLD } from '../ds'
import AndroidOpacity from '../opacity/index.android'

jest.mock('react-native', () => ({
  ...jest.requireActual('react-native'),
  View: 'View',
  TouchableOpacity: 'TouchableOpacity',
  TouchableWithoutFeedback: 'TouchableWithoutFeedback'
}))

const event = { nativeEvent: { pageX: 12, pageY: 34 } }

describe('Touchable V2', () => {
  afterEach(() => {
    jest.useRealTimers()
    ;(global as any).__mockStoreState__.isScrolling = false
  })

  it('首击立即锁定，按实例隔离，间隔到期后放行', async () => {
    jest.useFakeTimers()
    const onPress = jest.fn()
    const first = render(<Touchable onPress={onPress} />)
    const second = render(<Touchable onPress={onPress} />)
    first.root.props.onPress(event)
    first.root.props.onPress(event)
    second.root.props.onPress(event)
    expect(onPress).not.toHaveBeenCalled()
    await Promise.resolve()
    expect(onPress).toHaveBeenCalledTimes(2)
    expect(onPress).toHaveBeenCalledWith(event.nativeEvent)

    jest.advanceTimersByTime(CLICK_LOCK_MS - 1)
    first.root.props.onPress(event)
    await Promise.resolve()
    expect(onPress).toHaveBeenCalledTimes(2)
    jest.advanceTimersByTime(1)
    first.root.props.onPress(event)
    await Promise.resolve()
    expect(onPress).toHaveBeenCalledTimes(3)
  })

  it('关闭防连点仍拦截滚动，使用新回调并透传无反馈事件', async () => {
    const onPress = jest.fn()
    const onPressIn = jest.fn()
    const view = render(<Touchable withoutFeedback onPress={onPress} />)
    const press = view.root.props.onPress
    press(event)
    const next = jest.fn()
    view.rerender(<Touchable withoutFeedback delay={false} onPress={next} onPressIn={onPressIn} />)
    view.root.props.onPressIn(event)
    expect(onPressIn).toHaveBeenCalledWith(event)
    expect(view.root.props.onPress).toBe(press)
    const state = (global as any).__mockStoreState__
    state.isScrolling = true
    press(event)
    state.isScrolling = false
    press(event)
    press(event)
    await Promise.resolve()
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(next).toHaveBeenCalledTimes(2)
  })

  it('触摸移动超过阈值后点击作废，滑回起点也不恢复', async () => {
    const onPress = jest.fn()
    const view = render(<Touchable delay={false} onPress={onPress} />)
    view.root.props.onTouchStart(event)
    view.root.props.onTouchMove({
      nativeEvent: { pageX: 12 + TOUCH_MOVE_THRESHOLD + 1, pageY: 34 }
    })
    view.root.props.onTouchMove(event)
    view.root.props.onPress(event)
    await Promise.resolve()
    expect(onPress).not.toHaveBeenCalled()
  })

  it('未收到移动事件时，抬手坐标超出阈值也拦截点击', async () => {
    const onPress = jest.fn()
    const view = render(<Touchable delay={false} onPress={onPress} />)
    view.root.props.onPressIn(event)
    view.root.props.onPress({
      nativeEvent: { pageX: 12, pageY: 34 + TOUCH_MOVE_THRESHOLD + 1 }
    })
    await Promise.resolve()
    expect(onPress).not.toHaveBeenCalled()
  })

  it('多指按下不会清除已取消状态', async () => {
    const onPress = jest.fn()
    const view = render(<Touchable delay={false} onPress={onPress} />)
    view.root.props.onTouchStart(event)
    view.root.props.onTouchMove({
      nativeEvent: { pageX: 12 + TOUCH_MOVE_THRESHOLD + 1, pageY: 34 }
    })
    view.root.props.onTouchStart({
      nativeEvent: {
        pageX: 12,
        pageY: 34,
        touches: [
          { pageX: 12, pageY: 34 },
          { pageX: 16, pageY: 36 }
        ]
      }
    })
    view.root.props.onPress(event)
    await Promise.resolve()
    expect(onPress).not.toHaveBeenCalled()
  })

  it('轻微抖动和取消后的下一次点击正常响应', async () => {
    const onPress = jest.fn()
    const view = render(<Touchable delay={false} onPress={onPress} />)

    view.root.props.onTouchStart(event)
    view.root.props.onTouchMove({
      nativeEvent: { pageX: 12 + TOUCH_MOVE_THRESHOLD, pageY: 34 }
    })
    view.root.props.onPress({
      nativeEvent: { pageX: 12 + TOUCH_MOVE_THRESHOLD, pageY: 34 }
    })
    await Promise.resolve()
    expect(onPress).toHaveBeenCalledTimes(1)

    // 手势被原生取消时没有 onPress，需由 onPressOut 清理后才能接受下一次点击
    view.root.props.onTouchStart(event)
    view.root.props.onTouchMove({
      nativeEvent: { pageX: 12 + TOUCH_MOVE_THRESHOLD + 1, pageY: 34 }
    })
    view.root.props.onPressOut(event)
    await Promise.resolve()
    view.root.props.onTouchStart(event)
    view.root.props.onPress(event)
    await Promise.resolve()
    expect(onPress).toHaveBeenCalledTimes(2)
  })

  it('Android 按样式透明度变暗，松手恢复最新值', () => {
    const setNativeProps = jest.fn()
    const onPressOut = jest.fn()
    const view = render(<AndroidOpacity style={[{ opacity: 1 }, { opacity: 0.5 }]} />, {
      createNodeMock: () => ({ setNativeProps })
    })
    view.root.props.onPressIn(event)
    expect(setNativeProps).toHaveBeenCalledWith({ style: { opacity: 0.5 * ACTIVE_OPACITY } })
    view.rerender(<AndroidOpacity style={{ opacity: 0 }} onPressOut={onPressOut} />)
    view.root.props.onPressOut(event)
    expect(setNativeProps).toHaveBeenLastCalledWith({ style: { opacity: 0 } })
    expect(onPressOut).toHaveBeenCalledWith(event)
  })
})
