/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 00:00:00
 *
 * 节流调试配置与观察规则 (合并在 renderTrace 本地配置中)
 */
import { DEV } from '@src/config'
import { RENDER_TRACE } from '../render-trace/config'

export type ThrottleTraceConfig = {
  /** 采集开关 */
  enabled: boolean

  /** 观察目标, 命中策略 scope / 全名; 为空不采集, '*' 表示全部 */
  include: string[]
}

/** 策略名抬头即页面标识: subject.rec -> subject */
export function scopeOf(name: string) {
  const index = name.indexOf('.')
  return index < 0 ? name : name.slice(0, index)
}

/** 无点规则匹配 scope, 带点规则按策略全名前缀匹配 */
function matchRule(rule: string, name: string) {
  const text = rule.trim().replace(/\.+$/, '')
  if (!text) return false
  if (text === '*') return true
  if (text.includes('.')) return name === text || name.startsWith(`${text}.`)

  return scopeOf(name) === text
}

/** 节流观测配置: 总开关跟随 renderTrace.enabled, 规则取 renderTrace.throttle */
export function getThrottleConfig(): ThrottleTraceConfig {
  const include = RENDER_TRACE.throttle
  return { enabled: DEV && RENDER_TRACE.enabled && include.length > 0, include }
}

/** 事件是否需要采集 */
export function isWatched(name: string) {
  const { enabled, include } = getThrottleConfig()
  return enabled && include.some(rule => matchRule(rule, name))
}
