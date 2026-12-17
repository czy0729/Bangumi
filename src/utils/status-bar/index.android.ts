/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 *
 * 状态栏统一入口 (Android)
 */
import { StatusBar } from 'react-native'

import type { StatusBarStyle } from './types'

export * from './types'
export * from './utils'

/** 设置状态栏文字样式 */
export function setStatusBarStyle(style: StatusBarStyle, animated: boolean = false) {
  StatusBar.setBarStyle(style, animated)
}

/** 启动初始化: 默认深色文字 + 底色透明 */
export function initStatusBar() {
  StatusBar.setBarStyle('dark-content')

  // RN 0.88 已移除该方法, Android 使用的 0.72 仍支持
  const statusBar = StatusBar as unknown as {
    setBackgroundColor?: (color: string) => void
  }
  statusBar.setBackgroundColor?.('transparent')
}
