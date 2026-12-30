/*
 * @Author: czy0729
 * @Date: 2026-12-31 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 00:00:00
 *
 * 页面入场事件与延迟初始化
 */
import { scheduleEnterComplete } from '../usePageLifecycle'

let mockAndroid = true
jest.mock('@constants/env', () => ({
  get ANDROID() {
    return mockAndroid
  }
}))
jest.mock('@react-navigation/native', () => ({}))
jest.mock('@utils/scheduler', () => ({ runWhenIdle: (fn: () => void) => fn() }))

function setup() {
  let focused = true
  type Listener = (event: { data: { closing: boolean } }) => void
  const listeners = new Map<string, Listener>()
  const navigation = {
    isFocused: () => focused,
    addListener: jest.fn().mockImplementation((name: string, listener: Listener) => {
      listeners.set(name, listener)
      return () => listeners.delete(name)
    })
  }
  const complete = jest.fn()
  const cancel = scheduleEnterComplete(navigation, complete)
  function emit(name: string, closing: boolean = false) {
    if (name === 'focus' || name === 'blur') focused = name === 'focus'
    listeners.get(name)?.({ data: { closing } })
  }
  return { complete, cancel, emit, listeners }
}

describe('scheduleEnterComplete', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    mockAndroid = true
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('只在入场结束时初始化一次并移除监听', () => {
    const { complete, emit, listeners } = setup()
    jest.advanceTimersByTime(300)
    emit('transitionEnd', true)
    expect(complete).not.toHaveBeenCalled()
    emit('transitionEnd')
    expect(complete).toHaveBeenCalledTimes(1)
    expect(listeners.size).toBe(0)
    expect(jest.getTimerCount()).toBe(0)
    emit('focus')
    emit('transitionEnd')
    jest.runAllTimers()
    expect(complete).toHaveBeenCalledTimes(1)
  })

  it('入场中被覆盖时暂停，返回后重新等待入场', () => {
    const { complete, emit } = setup()
    emit('blur')
    emit('transitionEnd')
    jest.advanceTimersByTime(1000)
    emit('focus')
    expect(complete).not.toHaveBeenCalled()
    emit('transitionEnd')
    expect(complete).toHaveBeenCalledTimes(1)
  })

  it('重新聚焦后没有转场事件时兜底，迟到的入场事件不重复初始化', () => {
    const { complete, emit } = setup()
    jest.advanceTimersByTime(300)
    emit('blur')
    emit('focus')
    jest.advanceTimersByTime(649)
    expect(complete).not.toHaveBeenCalled()
    jest.advanceTimersByTime(1)
    expect(complete).toHaveBeenCalledTimes(1)
    emit('transitionEnd')
    expect(complete).toHaveBeenCalledTimes(1)
  })

  it('快速返回取消监听、计时和已排队的事件', () => {
    const { complete, cancel, listeners } = setup()
    const late = listeners.get('transitionEnd')
    cancel()
    expect(listeners.size).toBe(0)
    expect(jest.getTimerCount()).toBe(0)
    late({ data: { closing: false } })
    expect(complete).not.toHaveBeenCalled()
  })

  it('非 Android 仍在空闲后延迟 240ms 执行', () => {
    mockAndroid = false
    const { complete, listeners } = setup()
    expect(listeners.size).toBe(0)
    jest.advanceTimersByTime(239)
    expect(complete).not.toHaveBeenCalled()
    jest.advanceTimersByTime(1)
    expect(complete).toHaveBeenCalledTimes(1)
  })
})
