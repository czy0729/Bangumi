/*
 * @Author: czy0729
 * @Date: 2024-01-04 14:12:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-29 04:44:47
 */
import { useCallback, useRef, useState } from 'react'
import { _, useInitStore } from '@stores'
import { androidDayNightToggle } from '@utils'
import { useIsFocused, usePageLifecycle } from '@utils/hooks'
import { getLive2DFocusScript } from '@_/wrapped/live-2d'
import { EVENT_APP_TAB_PRESS } from '@src/navigations/tab-bar'
import store from './store'

import type { GestureResponderEvent } from 'react-native'
import type { WebView } from 'react-native-webview'
import type { NavigationProps } from '@types'
import type { Ctx } from './types'

/** 发现页面逻辑 */
export function useDiscoveryPage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  const { id, $, navigation } = context

  const webviewRef = useRef<WebView>(null)
  const rafRef = useRef<number>(0)
  const [loaded, setLoaded] = useState(false)
  const isFocused = useIsFocused()

  const handleMessage = useCallback(() => {
    setLoaded(true)
  }, [])
  const handleForwardRef = useCallback((ref: WebView) => {
    webviewRef.current = ref
  }, [])
  const handleTouchMove = useCallback(
    (e: GestureResponderEvent) => {
      if (!loaded || !isFocused) return

      const touch = e.nativeEvent?.touches?.[0]
      if (!touch || !webviewRef.current) return

      const { pageX, pageY } = touch
      if (rafRef.current) return

      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0

        if (!webviewRef.current) return
        webviewRef.current.injectJavaScript(getLive2DFocusScript(pageX, pageY))
      })
    },
    [loaded, isFocused]
  )

  usePageLifecycle(
    {
      onEnter() {
        $.init()

        navigation.addListener(`${EVENT_APP_TAB_PRESS}|Discovery`, () => {
          $.onRefreshThenScrollTop()
        })
      },
      onFocus() {
        androidDayNightToggle(_.isDark)
      }
    },
    id
  )

  return {
    ...context,

    /** WebView (live2D 舞台) 是否加载完成 */
    loaded,

    /** WebView 加载完成信号回调 */
    handleMessage,

    /** live2D 舞台 WebView 引用回调 */
    handleForwardRef,

    /** live2D 视线跟随触摸移动回调 */
    handleTouchMove
  }
}
