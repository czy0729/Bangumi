/*
 * @Author: czy0729
 * @Date: 2026-03-28 21:56:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 00:00:00
 */
import { AppState } from 'react-native'
import { IOS } from '@constants'

type Listener = (clock: number) => void

/** 播放帧间隔 (ms) */
const INTERVAL = IOS ? 120 : 160

/** 订阅者列表 */
const listeners = new Set<Listener>()

/** 由实际经过时间换算的时钟计数 */
let clock = 0

/** 时钟起点时间戳 */
let origin = 0

let timer: ReturnType<typeof setTimeout> | null = null
let appStateSubscription: { remove: () => void } | null = null

function isActive() {
  return AppState.currentState === 'active'
}

function clearTimer() {
  if (timer !== null) {
    clearTimeout(timer)
    timer = null
  }
}

function schedule() {
  if (timer !== null || listeners.size === 0 || !isActive()) return
  const delay = Math.max(0, origin + (clock + 1) * INTERVAL - Date.now())
  timer = setTimeout(tick, delay)
}

function tick() {
  timer = null
  if (listeners.size === 0 || !isActive()) return

  const next = Math.floor((Date.now() - origin) / INTERVAL)
  if (next <= clock) {
    schedule()
    return
  }

  clock = next
  listeners.forEach(fn => fn(clock))
  schedule()
}

function handleAppState(state: string) {
  if (state === 'active') {
    origin = Date.now() - clock * INTERVAL
    schedule()
  } else {
    clearTimer()
  }
}

/** 当前时钟计数 */
export function getClockTick() {
  return clock
}

export function subscribeClock(fn: Listener) {
  const wasEmpty = listeners.size === 0
  listeners.add(fn)

  if (wasEmpty) {
    origin = Date.now() - clock * INTERVAL
    appStateSubscription = AppState.addEventListener('change', handleAppState)
    schedule()
  }

  return () => {
    listeners.delete(fn)
    if (listeners.size === 0) {
      clearTimer()
      appStateSubscription?.remove()
      appStateSubscription = null
    }
  }
}
