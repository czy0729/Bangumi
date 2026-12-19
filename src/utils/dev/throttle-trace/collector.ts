/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 00:00:00
 *
 * 节流事件采集: 过滤观察范围并补充页面路由与调用点
 */
import { isWatched, scopeOf } from './config'
import { pushRecord } from './report'

import type { ThrottleEvent } from '@utils/throttle/events'
import type { ThrottleRoute, ThrottleTraceRecord } from './types'

/** 路由参数收集上限 */
const MAX_PARAMS = 16
const MAX_PARAM_TEXT = 120

/** 调用点最大长度 */
const MAX_CALLER = 160

/** 采集层自身栈帧, 不作为调用点 */
const CALLER_SKIP = ['src/utils/throttle/', 'src/utils/dev/']

type NavigationHolder = {
  navigationReference: () =>
    | {
        getCurrentRoute?: () =>
          | {
              name: string
              params?: Record<string, unknown>
            }
          | undefined
      }
    | undefined
}

function compactParams(
  params: Record<string, unknown> | undefined
): Record<string, string | number | boolean> | undefined {
  if (!params || typeof params !== 'object') return undefined

  const result: Record<string, string | number | boolean> = {}
  let count = 0
  for (const key of Object.keys(params)) {
    if (count >= MAX_PARAMS) break

    const value = params[key]
    if (value == null) continue

    if (typeof value === 'string') {
      result[key] = value.length > MAX_PARAM_TEXT ? `${value.slice(0, MAX_PARAM_TEXT)}…` : value
      count += 1
    } else if (typeof value === 'number' || typeof value === 'boolean') {
      result[key] = value
      count += 1
    }
  }

  return count ? result : undefined
}

/** 延迟加载导航模块, 避免入口启动链提前求值 */
function readRoute(): ThrottleRoute | undefined {
  try {
    const navigation = require('@utils/app/navigation') as NavigationHolder
    const route = navigation.navigationReference()?.getCurrentRoute?.()
    if (!route) return undefined

    const params = compactParams(route.params)
    return params ? { name: String(route.name), params } : { name: String(route.name) }
  } catch {
    return undefined
  }
}

/** 取第一个业务栈帧作为调用点 */
function captureCaller(): string | undefined {
  try {
    const stack = new Error().stack
    if (!stack) return undefined

    const lines = stack.split('\n')
    for (let index = 1; index < lines.length; index += 1) {
      const line = lines[index]
      if (CALLER_SKIP.some(part => line.includes(part))) continue

      const location = line.match(/(src\/[^\s():]+):(\d+)(?::\d+)?/)
      if (!location) continue

      const nameMatch = line.match(/\bat\s+(?:async\s+)?(?:[\w$.]+\.)?([\w$]+)\s*\(/)
      const text = `${location[1]}:${location[2]}${nameMatch ? ` ${nameMatch[1]}` : ''}`
      return text.length > MAX_CALLER ? text.slice(0, MAX_CALLER) : text
    }
  } catch {}

  return undefined
}

/** 处理引擎判定事件 */
export function handleEvent(event: ThrottleEvent) {
  if (!isWatched(event.name)) return

  const record: ThrottleTraceRecord = {
    ...event,
    scope: scopeOf(event.name),
    route: readRoute(),
    caller: captureCaller()
  }
  pushRecord(record)
}
