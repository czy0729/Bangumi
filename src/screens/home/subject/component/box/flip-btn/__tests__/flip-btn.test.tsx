/*
 * @Author: czy0729
 * @Date: 2026-12-28 17:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 17:00:00
 *
 * 条目收藏按钮回填与翻面时序
 */
import { feedback, isAnimationDisabled, timing } from '@utils'
import FlipBtn from '../flip-btn'

import type { FlipBtnProps } from '../types'

jest.mock('react-native', () => ({ Pressable: 'Pressable' }))
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: 'AnimatedView' },
  Easing: { linear: jest.fn() },
  useSharedValue: (value: number) => jest.requireActual('react').useRef({ value }).current,
  useAnimatedStyle: (read: () => unknown) => read(),
  interpolateColor: (value: number, _range: number[], colors: string[]) => colors[value]
}))
jest.mock('mobx-react', () => ({ observer: (component: unknown) => component }))
jest.mock('@stores', () => ({
  _: {
    create: (styles: object) => styles,
    select: (light: string) => light,
    device: (phone: number) => phone,
    r: (value: number) => value,
    colorBg: 'bg',
    colorPrimary: 'primary',
    colorWarning: 'warning'
  }
}))
jest.mock('@utils/throttle', () => jest.requireActual('@utils/throttle/timer'))
jest.mock('@utils', () => ({
  feedback: jest.fn(),
  isAnimationDisabled: jest.fn(),
  timing: jest.fn(),
  getType: (label: string, fallback: string) =>
    ({ 在看: 'primary', 看过: 'warning' }[label] || fallback)
}))
jest.mock('../btns', () => 'Face')

const { act, create } = jest.requireActual('react-test-renderer')
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const props: FlipBtnProps = {
  animate: false,
  btnText: '在看',
  rating: 0,
  privacy: 0,
  last: '',
  onAnimated: jest.fn(),
  onPress: jest.fn()
}
let renderer: any
function render(update: Partial<FlipBtnProps> = {}) {
  act(() => {
    const element = <FlipBtn {...props} {...update} />
    if (renderer) renderer.update(element)
    else renderer = create(element)
  })
}

const button = () => renderer.root.findByType('Pressable').props
const finish = (index = 0) => (timing as jest.Mock).mock.calls[index][2]
const advance = (ms: number) => act(() => jest.advanceTimersByTime(ms))

beforeEach(() => {
  jest.useFakeTimers()
  ;(isAnimationDisabled as jest.Mock).mockReset().mockReturnValue(false)
  ;(timing as jest.Mock).mockReset().mockImplementation(value => value)
})
afterEach(() => {
  if (renderer) act(() => renderer.unmount())
  renderer = undefined
  jest.clearAllMocks()
  jest.useRealTimers()
})

it.each([true, false])('点击先于松手为 %s 时均等回弹结束才打开弹窗', early => {
  render()
  const { onPressIn, onPressOut, onPress } = button()
  onPressIn()
  if (early) onPress()
  onPressOut()
  if (!early) onPress()
  expect(timing).toHaveBeenLastCalledWith(1, { duration: 100 }, expect.any(Function))
  expect(props.onPress).not.toHaveBeenCalled()
  act(() => finish(1)(true))
  expect(props.onPress).toHaveBeenCalledTimes(1)
})

it('滑出取消、再次按下和卸载后均不响应旧回弹', () => {
  render()
  const { onPressIn, onPressOut, onPress } = button()
  onPressIn()
  onPressOut()
  act(() => finish(1)(true))
  onPressIn()
  onPressOut()
  onPress()
  onPressIn()
  act(() => finish(3)(true))
  onPressOut()
  onPress()
  act(() => renderer.unmount())
  renderer = undefined
  act(() => finish(5)(true))
  expect(props.onPress).not.toHaveBeenCalled()
})

it('系统关闭动画时同步回弹，翻面无需等待', () => {
  ;(isAnimationDisabled as jest.Mock).mockReturnValue(true)
  ;(timing as jest.Mock).mockImplementation((value, _config, complete) => {
    complete?.(true)
    return value
  })
  render()
  button().onPressIn()
  button().onPressOut()
  button().onPress()
  expect(props.onPress).toHaveBeenCalledTimes(1)
  render({ animate: true, rating: 7 })
  expect(props.onAnimated).toHaveBeenCalledTimes(1)
})

it('普通回填不翻面，提交后分批回填只反馈一次并展示最新评分和日期', () => {
  render({ btnText: '未收藏' })
  render()
  render({ animate: true })
  advance(240)
  expect(feedback).not.toHaveBeenCalled()
  render({ animate: true, btnText: '看过', rating: 7 })
  advance(239)
  const result = { btnText: '看过', rating: 7, last: '2026-12-28' }
  render({ ...result, animate: true })
  const faces = renderer.root.findAllByType('Face')
  expect(faces[0].props.btnText).toBe('在看')
  expect(faces[1].props).toMatchObject(result)
  expect(feedback).not.toHaveBeenCalled()
  expect(timing).not.toHaveBeenCalled()
  advance(1)
  expect(feedback).toHaveBeenCalledTimes(1)
  expect(timing).toHaveBeenCalledTimes(1)
  expect(timing).toHaveBeenCalledWith(1, expect.objectContaining({ duration: 480 }), expect.any(Function))
  expect(props.onAnimated).not.toHaveBeenCalled()
  act(() => finish()(true))
  expect(props.onAnimated).toHaveBeenCalledTimes(1)
  render(result)
  expect(renderer.root.findByType('Face').props).toMatchObject(result)
  button().onPress()
  expect(props.onPress).toHaveBeenCalledTimes(1)
  render({ ...result, animate: true, privacy: 1 })
  advance(240)
  expect(feedback).toHaveBeenCalledTimes(2)
})

it('延迟期间撤销翻面不震动也不启动动画', () => {
  render()
  render({ animate: true, rating: 5 })
  render()
  advance(240)
  expect(feedback).not.toHaveBeenCalled()
  expect(timing).not.toHaveBeenCalled()
})

it('取消或卸载后忽略旧翻面回调', () => {
  render()
  render({ animate: true, rating: 5 })
  advance(240)
  const complete = finish()
  act(() => complete(false))
  expect(props.onAnimated).not.toHaveBeenCalled()
  act(() => renderer.unmount())
  renderer = undefined
  act(() => complete(true))
  expect(props.onAnimated).not.toHaveBeenCalled()
})
