/*
 * @Author: czy0729
 * @Date: 2019-03-30 19:25:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-09 15:54:33
 */
import { Suspense, useEffect } from 'react'
import { AppState, LogBox } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { observer } from 'mobx-react'
// 入口直连子模块, 避免 @components / @utils / @constants barrel 被启动链全量求值
import { DeepLink } from '@components/deep-link'
import { HoldMenuProvider } from '@components/hold-menu'
import { Provider } from '@components/provider'
import { AppCommon } from '@_/base/app-common/index.lazy'
import { _ } from '@stores'
import { startLogCapture } from '@utils/dev/render-trace/logs'
import { startRequestCapture } from '@utils/dev/render-trace/requests'
import useCachedResources from '@utils/hooks/useCachedResources'
import useErrorHandlerAndroid from '@utils/hooks/useErrorHandlerAndroid'
import useOrientationSync from '@utils/hooks/useOrientationSync'
import useWSALayout from '@utils/hooks/useWSALayout'
import { initStatusBar } from '@utils/status-bar'
import { refreshStatusBarStyle, setStatusBarTheme } from '@utils/status-bar/controller'
import { ANDROID } from '@constants/env'
import NativeStacks from '@src/navigations/native-stacks'

/**
 * 这里不再调用 enableScreens(false)
 * react-native-screens 4.x 默认启用 (ENABLE_SCREENS 初始值为 isNativePlatformSupported),
 * 而 enableScreens(false) 会让 Screen 的 enabled 降级为 false (Screen.tsx 默认值取 screensEnabled()),
 * 页面退化为普通 View 全部常驻内存, 是 iOS 上跳几个页面内存就打满被 Jetsam 掉的主因
 */
// enableScreens(ANDROID)

LogBox.ignoreAllLogs(true)

// 开发环境接管 console: 调试服务在线时只发到面板, 不在线才照常打印到终端
startLogCapture()

// 开发环境捕获请求, 展示在客户端日志右侧
startRequestCapture()

initStatusBar()

function App() {
  // 加载图标等资源
  const loadingResult = useCachedResources()

  // 全局致命错误捕捉 (仅安卓有实现, 其他平台为空实现)
  useErrorHandlerAndroid()

  // 同步屏幕方向到主题仓库
  useOrientationSync()

  // 监听 WSA 子系统窗口尺寸变化, 更新布局
  useWSALayout()

  // 把主题状态推送给状态栏控制器, 状态栏样式统一由控制器计算
  const isDark = _.isDark
  useEffect(() => {
    setStatusBarTheme(isDark)
  }, [isDark])

  // 从后台 / 原生弹窗返回后强制重设一次, 防止原生侧重置过状态栏样式
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') refreshStatusBarStyle()
    })

    return () => {
      subscription?.remove?.()
    }
  }, [])

  if (!loadingResult) return null

  const isLoadingComplete = loadingResult >= 3
  const elStacks = <NativeStacks isLoadingComplete={isLoadingComplete} />

  /**
   * iOS 26 的玻璃转场会把页面做圆角裁切和轻微缩放, 四边会露出底下容器的背景
   * 根链必须是与主题一致的不透明底色 (container.plain), 否则黑暗模式下会闪白色边缘
   */
  const style = _.ios(_.container.plain, _.container.flex)

  return (
    <GestureHandlerRootView style={style}>
      <SafeAreaProvider style={style}>
        <Provider>
          {!ANDROID ? <HoldMenuProvider>{elStacks}</HoldMenuProvider> : elStacks}
          {isLoadingComplete && (
            <Suspense>
              <AppCommon />
              <DeepLink />
            </Suspense>
          )}
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

export default observer(App)
