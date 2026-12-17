/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 */
import type { ScreenStatusBarIntent, StatusBarStyle } from './types'

/** 主题对应的状态栏文字样式 (RN StatusBar API) */
export function getThemeStatusBarStyle(isDark: boolean): StatusBarStyle {
  return isDark ? 'light-content' : 'dark-content'
}

/** 把页面声明的语义解析为实际的 StatusBar 样式 */
export function resolveStatusBarStyle(
  intent: ScreenStatusBarIntent | undefined,
  isDark: boolean
): StatusBarStyle {
  if (intent === 'light') return 'light-content'
  if (intent === 'dark') return 'dark-content'
  return getThemeStatusBarStyle(isDark)
}

type StateLike = {
  index?: number
  key?: string
  routes?: RouteLike[]
}

type RouteLike = {
  key?: string
  state?: StateLike
}

/** 从导航状态中取当前栈顶的叶子路由 key */
export function getTopRouteKey(state: unknown): string {
  let current = state as StateLike | undefined
  while (current && Array.isArray(current.routes) && current.routes.length) {
    const index = typeof current.index === 'number' ? current.index : current.routes.length - 1
    const route = current.routes[index]
    if (!route) break

    const nested = route.state
    if (nested && Array.isArray(nested.routes) && nested.routes.length) {
      current = nested
      continue
    }

    return route.key || ''
  }

  return current?.key || ''
}
