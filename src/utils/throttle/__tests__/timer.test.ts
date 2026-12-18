/*
 * @Author: czy0729
 * @Date: 2026-12-18 21:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 00:00:00
 *
 * 定时器包: 延迟, 周期, 按 key 与整体清理
 */
import { createTimerBag } from '../timer'

beforeEach(() => {
  jest.useFakeTimers()
})

afterEach(() => {
  jest.useRealTimers()
})

describe('after', () => {
  it('到时间才执行, 返回的取消函数可以取消', () => {
    const timers = createTimerBag()
    const callback = jest.fn()

    timers.after(100, callback)
    jest.advanceTimersByTime(99)
    expect(callback).not.toHaveBeenCalled()

    jest.advanceTimersByTime(1)
    expect(callback).toHaveBeenCalledTimes(1)

    const cancel = jest.fn()
    const stop = timers.after(100, cancel)
    stop()
    jest.advanceTimersByTime(200)
    expect(cancel).not.toHaveBeenCalled()
  })

  it('同 key 后调度覆盖前调度', () => {
    const timers = createTimerBag()
    const first = jest.fn()
    const second = jest.fn()

    timers.after(100, first, 'flip')
    expect(timers.has('flip')).toBe(true)

    jest.advanceTimersByTime(50)
    timers.after(100, second, 'flip')

    jest.advanceTimersByTime(99)
    expect(first).not.toHaveBeenCalled()
    expect(second).not.toHaveBeenCalled()

    jest.advanceTimersByTime(1)
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
    expect(timers.has('flip')).toBe(false)
  })

  it('同 key 的 after 与 every 互相覆盖', () => {
    const timers = createTimerBag()
    const timeout = jest.fn()
    const interval = jest.fn()

    timers.every(100, interval, 'mix')
    timers.after(100, timeout, 'mix')
    jest.advanceTimersByTime(200)

    expect(interval).not.toHaveBeenCalled()
    expect(timeout).toHaveBeenCalledTimes(1)
    expect(timers.has('mix')).toBe(false)
  })

  it('cancel 取消指定 key 的定时器', () => {
    const timers = createTimerBag()
    const callback = jest.fn()

    timers.after(100, callback, 'a')
    timers.cancel('a')
    jest.advanceTimersByTime(200)

    expect(callback).not.toHaveBeenCalled()
    expect(timers.has('a')).toBe(false)
  })
})

describe('every', () => {
  it('周期执行, 返回的取消函数可停止', () => {
    const timers = createTimerBag()
    const callback = jest.fn()

    const stop = timers.every(100, callback)
    jest.advanceTimersByTime(350)
    expect(callback).toHaveBeenCalledTimes(3)

    stop()
    jest.advanceTimersByTime(200)
    expect(callback).toHaveBeenCalledTimes(3)
  })

  it('同 key 后调度覆盖前调度', () => {
    const timers = createTimerBag()
    const first = jest.fn()
    const second = jest.fn()

    timers.every(100, first, 'poll')
    jest.advanceTimersByTime(150)
    expect(first).toHaveBeenCalledTimes(1)

    timers.every(100, second, 'poll')
    jest.advanceTimersByTime(200)
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledTimes(2)

    timers.cancel('poll')
    jest.advanceTimersByTime(200)
    expect(second).toHaveBeenCalledTimes(2)
  })
})

describe('clear', () => {
  it('清空全部定时器后仍可继续调度', () => {
    const timers = createTimerBag()
    const timeout = jest.fn()
    const interval = jest.fn()

    timers.after(100, timeout)
    timers.every(100, interval)
    timers.clear()

    jest.advanceTimersByTime(300)
    expect(timeout).not.toHaveBeenCalled()
    expect(interval).not.toHaveBeenCalled()

    timers.after(100, timeout)
    jest.advanceTimersByTime(100)
    expect(timeout).toHaveBeenCalledTimes(1)
  })
})