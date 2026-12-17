/*
 * @Author: czy0729
 * @Date: 2019-03-30 19:25:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 01:40:00
 *
 * 统一入口: 只负责根视图组装, 模块级副作用见 utils/app/startup, 根部生命周期见 hooks/app-startup
 */
import { Suspense } from 'react'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { observer } from 'mobx-react'
// 入口直连子模块, 避免 @components / @utils / @constants barrel 被启动链全量求值
import { DeepLink } from '@components/deep-link'
import { HoldMenuProvider } from '@components/hold-menu'
import { Provider } from '@components/provider'
import { AppCommon } from '@_/base/app-common/index.lazy'
import { _ } from '@stores'
import { startupApp } from '@utils/app/startup'
import useAppStartup from '@utils/hooks/app-startup'
import { ANDROID } from '@constants/env'
import NativeStacks from '@src/navigations/native-stacks'

// 模块求值时执行入口全局副作用
startupApp()

function App() {
  // 加载图标等资源, 并挂载根部生命周期
  const loadingResult = useAppStartup()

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
