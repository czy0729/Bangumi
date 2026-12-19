/*
 * @Author: czy0729
 * @Date: 2026-12-18 01:38:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 01:38:48
 *
 * 入口启动: 模块级全局副作用 (LogBox 屏蔽、日志与请求捕获、状态栏初始化)
 */
import { LogBox } from 'react-native'
import { startLogCapture } from '@utils/dev/render-trace/logs'
import { startRequestCapture } from '@utils/dev/render-trace/requests'
import { startThrottleTrace } from '@utils/dev/throttle-trace'
import { initStatusBar } from '@utils/status-bar'

/**
 * 这里不再调用 enableScreens(false)
 * react-native-screens 4.x 默认启用 (ENABLE_SCREENS 初始值为 isNativePlatformSupported),
 * 而 enableScreens(false) 会让 Screen 的 enabled 降级为 false (Screen.tsx 默认值取 screensEnabled()),
 * 页面退化为普通 View 全部常驻内存, 是 iOS 上跳几个页面内存就打满被 Jetsam 掉的主因
 */
// enableScreens(ANDROID)

/** 执行入口全局副作用, 在 App 模块求值时调用一次 */
export function startupApp() {
  LogBox.ignoreAllLogs(true)

  // 开发环境接管 console: 调试服务在线时只发到面板, 不在线才照常打印到终端
  startLogCapture()

  // 开发环境捕获请求, 展示在客户端日志右侧
  startRequestCapture()

  // 开发环境采集节流判定事件, 展示在节流调试面板
  startThrottleTrace()

  initStatusBar()
}
