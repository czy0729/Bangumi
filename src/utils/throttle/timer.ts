/*
 * @Author: czy0729
 * @Date: 2026-12-18 21:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 00:00:00
 *
 * 定时器包: 统一登记 setTimeout / setInterval, 支持按 key 与整体清理
 */
/** 取消定时器函数 */
export type CancelTimer = () => void

/** 定时器包 */
export type TimerBag = {
  /** 延迟执行, 同 key 会取消旧定时器; 返回取消函数 */
  after(ms: number, callback: () => void, key?: string): CancelTimer

  /** 周期执行, 同 key 会取消旧定时器; 返回取消函数 */
  every(ms: number, callback: () => void, key?: string): CancelTimer

  /** 指定 key 的定时器是否存在 */
  has(key: string): boolean

  /** 取消指定 key 的定时器 */
  cancel(key: string): void

  /** 清空全部定时器, 之后仍可继续调度 */
  clear(): void
}

/** 创建定时器包 */
export function createTimerBag(): TimerBag {
  const timers = new Map<string, CancelTimer>()
  let seq = 0

  const nextKey = () => `@${(seq += 1)}`

  const after: TimerBag['after'] = (ms, callback, key) => {
    const target = key ?? nextKey()
    timers.get(target)?.()

    let timer: ReturnType<typeof setTimeout>
    const stop: CancelTimer = () => {
      clearTimeout(timer)
      if (timers.get(target) === stop) timers.delete(target)
    }
    timer = setTimeout(() => {
      if (timers.get(target) === stop) timers.delete(target)
      callback()
    }, ms)
    timers.set(target, stop)
    return stop
  }

  const every: TimerBag['every'] = (ms, callback, key) => {
    const target = key ?? nextKey()
    timers.get(target)?.()

    let timer: ReturnType<typeof setInterval>
    const stop: CancelTimer = () => {
      clearInterval(timer)
      if (timers.get(target) === stop) timers.delete(target)
    }
    timer = setInterval(callback, ms)
    timers.set(target, stop)
    return stop
  }

  const clear = () => {
    Array.from(timers.values()).forEach(stop => stop())
    timers.clear()
  }

  return {
    after,
    every,
    has(key: string) {
      return timers.has(key)
    },
    cancel(key: string) {
      const stop = timers.get(key)
      if (stop) {
        stop()
        timers.delete(key)
      }
    },
    clear
  }
}
