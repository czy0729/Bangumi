/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 00:00:00
 *
 * 节流调试入口与运行时控制
 */
import { DEV } from '@src/config'
import { subscribeThrottle } from '@utils/throttle/events'
import { RENDER_TRACE } from '../render-trace/config'
import { getThrottleConfig } from './config'
import { handleEvent } from './collector'

export type { ThrottleRoute, ThrottleTraceRecord } from './types'
export { getThrottleConfig, isWatched, scopeOf } from './config'

const holder = globalThis as {
  __THROTTLE_TRACE__?: boolean
  __RT?: Record<string, unknown>
}

/** 控制台调试句柄 (__RT.throttle) */
export const throttleApi = {
  /** 开启采集; 不传规则时已配置则原样启用, 未配置则观察全部 */
  enable(...rules: string[]) {
    const list = rules
      .map(rule => rule.trim().replace(/\.+$/, ''))
      .filter(Boolean)
    if (list.length) {
      const merged = new Set([...RENDER_TRACE.throttle, ...list])
      RENDER_TRACE.throttle = [...merged]
    } else if (!RENDER_TRACE.throttle.length) {
      RENDER_TRACE.throttle = ['*']
    }

    RENDER_TRACE.enabled = true
    return getThrottleConfig()
  },

  /** 关闭节流采集 */
  off() {
    RENDER_TRACE.throttle = []
    return getThrottleConfig()
  },

  get config() {
    return getThrottleConfig()
  }
}

/** 开始采集节流事件; 仅 DEV 生效 */
export function startThrottleTrace() {
  if (!DEV) return
  if (holder.__THROTTLE_TRACE__) return

  holder.__THROTTLE_TRACE__ = true
  subscribeThrottle(handleEvent)
  if (holder.__RT) holder.__RT.throttle = throttleApi
}
