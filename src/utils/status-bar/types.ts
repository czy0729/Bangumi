/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 */
import type { StatusBarStyle } from 'react-native'

export type { StatusBarStyle }

/**
 * 页面声明的状态栏语义
 * - auto: 跟随当前主题 (白天黑字 / 暗色白字)
 * - light: 白色文字 (深色或封面背景)
 * - dark: 黑色文字 (浅色背景)
 */
export type ScreenStatusBarIntent = 'auto' | 'light' | 'dark'
