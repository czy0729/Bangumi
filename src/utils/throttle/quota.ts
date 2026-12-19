/*
 * @Author: czy0729
 * @Date: 2026-12-18 21:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 00:00:00
 *
 * 一次启动内配额: 按策略标识全局共享计数, 跨页面实例生效
 */
import { emitThrottle } from './events'

/** 已用额度, 进程生命周期内按策略标识共享 */
const USED = new Map<string, number>()

/**
 * 尝试占用 1 个额度
 *
 * @param name 配额标识, 同名共享同一计数
 * @param limit 配额上限
 * @returns 满额返回 false
 */
export function takeQuota(name: string, limit: number): boolean {
  const used = USED.get(name) || 0
  if (used >= limit) {
    emitThrottle({
      kind: 'quota',
      name,
      time: Date.now(),
      verdict: 'block',
      reason: 'quota-full',
      usedBefore: used,
      usedAfter: used,
      limit
    })
    return false
  }

  USED.set(name, used + 1)
  emitThrottle({
    kind: 'quota',
    name,
    time: Date.now(),
    verdict: 'allow',
    reason: 'quota-ok',
    usedBefore: used,
    usedAfter: used + 1,
    limit
  })
  return true
}
