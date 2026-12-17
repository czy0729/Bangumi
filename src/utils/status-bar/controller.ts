/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 *
 * 状态栏控制器: 唯一下发状态栏样式的地方
 * 样式 = 当前主题 + 当前栈顶路由在声明表里的语义 (缺省 auto)
 */
import { setStatusBarStyle } from './index'
import { getTopRouteKey, resolveStatusBarStyle } from './utils'

import type { ScreenStatusBarIntent, StatusBarStyle } from './types'

let isDarkTheme = false
let topRouteKey = ''
let lastStyle: StatusBarStyle | null = null
let pendingClearTimer: ReturnType<typeof setTimeout> | null = null

/** 各页面声明的状态栏语义, key 为路由 route.key */
const declarations = new Map<string, ScreenStatusBarIntent>()

/** 样式变化订阅 (Android native-stack 需要同步 screenOptions.statusBarStyle) */
const listeners = new Set<() => void>()

function notifyStyleChange() {
  listeners.forEach(listener => listener())
}

function cancelPendingClear() {
  if (!pendingClearTimer) return

  clearTimeout(pendingClearTimer)
  pendingClearTimer = null
}

/** 当前应使用的状态栏样式 */
function getCurrentStyle(): StatusBarStyle {
  const intent = (topRouteKey && declarations.get(topRouteKey)) || 'auto'
  return resolveStatusBarStyle(intent, isDarkTheme)
}

/** 重新计算并下发当前应使用的状态栏样式, force 跳过相同样式缓存 */
function applyStatusBarStyle(force: boolean = false) {
  const style = getCurrentStyle()
  if (!force && style === lastStyle) return

  const changed = style !== lastStyle
  lastStyle = style
  setStatusBarStyle(style, false)
  if (changed) notifyStyleChange()
}

/** 强制重设当前样式 (回到前台 / 页面聚焦时, 防止原生侧重置后不同步) */
export function refreshStatusBarStyle() {
  applyStatusBarStyle(true)
}

/** 当前状态栏样式对应的 react-navigation 取值 */
export function getScreenStatusBarStyle(): 'dark' | 'light' {
  return getCurrentStyle() === 'light-content' ? 'light' : 'dark'
}

/** 订阅解析后的样式变化 */
export function subscribeStatusBarStyle(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** 主题变化 (由根部宿主推送) */
export function setStatusBarTheme(isDark: boolean) {
  isDarkTheme = !!isDark
  applyStatusBarStyle()
}

/** 导航状态变化: 以当前栈顶路由作为唯一生效页面 */
export function syncNavigationState(state: unknown) {
  cancelPendingClear()
  topRouteKey = getTopRouteKey(state)
  applyStatusBarStyle()
}

/** 页面声明自己的状态栏语义 (支持随业务状态变化更新) */
export function declarePageStatusBar(key: string, intent: ScreenStatusBarIntent) {
  if (!key) return

  if (key === topRouteKey) cancelPendingClear()
  declarations.set(key, intent)
  applyStatusBarStyle()
}

/**
 * 页面卸载时注销声明
 * 不立即重算: 出栈时导航状态随后会同步新的栈顶并下发样式,
 * 若此时按旧栈顶回退到 auto 会在上一页为 light 时闪一下黑字
 */
export function clearPageStatusBar(key: string) {
  if (!key) return

  declarations.delete(key)
  if (key !== topRouteKey) return

  /**
   * 顶层页面可能在路由不变的情况下卸载 (条件渲染 / ErrorBoundary 等)
   * 下一帧若它仍是栈顶且没有重新声明, 回退到 auto; 正常出栈时 syncNavigationState 会取消这次兜底
   */
  cancelPendingClear()
  pendingClearTimer = setTimeout(() => {
    pendingClearTimer = null
    if (topRouteKey === key && !declarations.has(key)) applyStatusBarStyle()
  }, 0)
}

/** 仅测试用: 重置控制器内部状态 */
export function resetStatusBarController() {
  cancelPendingClear()
  isDarkTheme = false
  topRouteKey = ''
  lastStyle = null
  declarations.clear()
  listeners.clear()
}
