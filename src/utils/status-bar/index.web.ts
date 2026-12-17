/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 *
 * 状态栏统一入口 (Web 空实现)
 */
import type { StatusBarStyle } from './types'

export * from './types'
export * from './utils'

/** 设置状态栏文字样式 */
export function setStatusBarStyle(style: StatusBarStyle, animated?: boolean) {
  void style
  void animated
}

/** 启动初始化 */
export function initStatusBar() {}
