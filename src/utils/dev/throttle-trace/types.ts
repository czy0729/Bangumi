/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 00:00:00
 *
 * 节流调试上报记录类型
 */
import type { ThrottleEvent } from '@utils/throttle/events'

/** 页面路由快照 */
export type ThrottleRoute = {
  name: string
  params?: Record<string, string | number | boolean>
}

/** 上报记录: 引擎事件 + 页面上下文 */
export type ThrottleTraceRecord = ThrottleEvent & {
  /** 策略所属页面前缀 */
  scope: string

  /** 事件发生时所在路由 */
  route?: ThrottleRoute

  /** 触发判定的业务调用点 */
  caller?: string
}
