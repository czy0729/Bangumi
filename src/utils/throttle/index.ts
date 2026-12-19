/*
 * @Author: czy0729
 * @Date: 2026-12-18 21:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 00:00:00
 *
 * 系统级节流引擎出口
 */
export { createCooldown } from './cooldown'
export { takeQuota } from './quota'
export { createTimerBag } from './timer'
export { subscribeThrottle } from './events'
export type { Cooldown, CooldownPolicy } from './cooldown'
export type { CancelTimer, TimerBag } from './timer'
export type {
  CooldownThrottleEvent,
  MarkThrottleEvent,
  QuotaThrottleEvent,
  ThrottleCooldownReason,
  ThrottleEvent,
  ThrottleListener,
  ThrottleQuotaReason,
  ThrottleSource,
  ThrottleVerdict
} from './events'
