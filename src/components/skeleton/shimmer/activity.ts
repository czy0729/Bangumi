/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 骨架屏共享系统状态与页面焦点订阅
 */
import { AccessibilityInfo, AppState } from 'react-native'

import type { ActivityListener, ShimmerPage } from './types'
import type { Navigation } from '@types'

const pages = new Map<Navigation, ShimmerPage>()
let foreground = false
let motionEnabled: boolean | undefined
let disposeSystem: () => void

function isActive(page: ShimmerPage) {
  return foreground && page.focused && motionEnabled
}

function readFocused(navigation: Navigation): boolean | undefined {
  const focused = navigation?.isFocused
  if (typeof focused === 'function') {
    try {
      return !!focused.call(navigation)
    } catch {
      return undefined
    }
  }
  return typeof focused === 'boolean' ? focused : undefined
}

export function canPrepareShimmer(navigation: Navigation) {
  if (!pages.size) return AppState.currentState === 'active'
  const page = pages.get(navigation)
  const focused = readFocused(navigation)
  return foreground && motionEnabled !== false && (focused ?? page?.focused) !== false
}

function notify(page: ShimmerPage) {
  const active = isActive(page)
  page.listeners.forEach(listener => listener(active))
}

// 无焦点事件时, 新订阅按 navigation.isFocused() 校正页面状态
function syncFocus(page: ShimmerPage, navigation: Navigation) {
  const focused = readFocused(navigation)
  if (focused === undefined || page.focused === focused) return
  page.focused = focused
  notify(page)
}

function subscribeSystem() {
  foreground = AppState.currentState === 'active'
  // 保留上次动态效果设置, 避免重订阅在查询返回前短暂失活
  const app = AppState.addEventListener('change', state => {
    foreground = state === 'active'
    pages.forEach(notify)
  })

  let pending = true
  const updateMotion = (reduced: boolean) => {
    pending = false
    motionEnabled = !reduced
    pages.forEach(notify)
  }
  const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', updateMotion)
  // 初始查询可能晚于设置变更或最后一个实例卸载。
  AccessibilityInfo.isReduceMotionEnabled().then(
    reduced => {
      if (pending) updateMotion(reduced)
    },
    () => {
      if (pending) updateMotion(false)
    }
  )

  return () => {
    pending = false
    app.remove()
    motion.remove()
  }
}

function createPage(navigation: Navigation): ShimmerPage {
  const page: ShimmerPage = {
    focused: true,
    listeners: new Set(),
    dispose: () => {}
  }
  if (typeof navigation?.addListener !== 'function') return page

  const setFocused = (focused: boolean) => {
    page.focused = focused
    notify(page)
  }
  let focus: () => void
  let blur: () => void
  try {
    focus = navigation.addListener('focus', () => setFocused(true))
    blur = navigation.addListener('blur', () => setFocused(false))
    page.focused = readFocused(navigation) ?? true
  } catch {
    page.focused = true
  }
  page.dispose = () => {
    focus?.()
    blur?.()
  }
  return page
}

export function subscribeActivity(navigation: Navigation, listener: ActivityListener) {
  if (!pages.size) disposeSystem = subscribeSystem()
  let page = pages.get(navigation)
  if (page) {
    syncFocus(page, navigation)
  } else {
    page = createPage(navigation)
    pages.set(navigation, page)
  }
  page.listeners.add(listener)
  listener(isActive(page))

  return () => {
    page.listeners.delete(listener)
    if (page.listeners.size) return
    page.dispose()
    pages.delete(navigation)
    if (!pages.size) disposeSystem()
  }
}
