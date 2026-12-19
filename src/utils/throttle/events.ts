/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 00:00:00
 *
 * 节流事件出口: 引擎只派发原始判定数据, 观测消费方自行注册
 */
/** 判定结果 */
export type ThrottleVerdict = 'allow' | 'block'

/** 冷却判定原因 */
export type ThrottleCooldownReason = 'cooling' | 'expired' | 'empty' | 'disabled'

/** 配额判定原因 */
export type ThrottleQuotaReason = 'quota-ok' | 'quota-full'

/** 冷却时间戳来源 */
export type ThrottleSource = 'memory' | 'storage' | 'none'

/** 冷却检查事件 */
export type CooldownThrottleEvent = {
  kind: 'cooldown'
  name: string
  key: string
  /** 毫秒时间戳 */
  time: number
  verdict: ThrottleVerdict
  reason: ThrottleCooldownReason
  /** 秒 */
  ttl: number
  persist: boolean
  /** 上次打点时间 (秒) */
  markedAt: number
  /** 剩余冷却 (秒) */
  remain: number
  /** 超出 ttl 的时长 (秒) */
  expiredAgo: number
  source: ThrottleSource
}

/** 冷却打点事件 */
export type MarkThrottleEvent = {
  kind: 'mark'
  name: string
  key: string
  time: number
  /** 写入的时间戳 (秒) */
  timestamp: number
  /** 覆盖前的内存值 (秒) */
  previous: number
  ttl: number
  persist: boolean
}

/** 配额检查事件 */
export type QuotaThrottleEvent = {
  kind: 'quota'
  name: string
  time: number
  verdict: ThrottleVerdict
  reason: ThrottleQuotaReason
  usedBefore: number
  usedAfter: number
  limit: number
}

/** 节流判定事件 */
export type ThrottleEvent = CooldownThrottleEvent | MarkThrottleEvent | QuotaThrottleEvent

/** 事件监听器 */
export type ThrottleListener = (event: ThrottleEvent) => void

let listener: ThrottleListener | null = null

/** 注册事件监听, 传 null 取消 */
export function subscribeThrottle(next: ThrottleListener | null) {
  listener = next
}

/** 派发判定事件, 监听器异常不影响节流流程 */
export function emitThrottle(event: ThrottleEvent) {
  if (!listener) return

  try {
    listener(event)
  } catch {}
}
