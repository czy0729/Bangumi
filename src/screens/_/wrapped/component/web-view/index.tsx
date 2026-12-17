/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 04:50:00
 *
 * 2026 社区年鉴 WebView
 */
import { useMemo } from 'react'
import WebViewComp from 'react-native-webview'
import { observer } from 'mobx-react'
import { SafeAreaView } from '@_'
import { stl } from '@utils'
import { useInsets } from '@utils/hooks'
import { IOS } from '@constants'
import { DEFAULT_PAGE_BACKGROUND } from '../../ds'
import { styles } from './styles'

import type { Props } from './types'

const FORCE_INSET = {
  top: 'never',
  bottom: 'never'
} as const

function WebView({ source, webViewRef, statusBarColor, ...other }: Props) {
  const { statusBarHeight } = useInsets()

  // 安卓 WebView 的 paddingTop 不会下移网页内容, 只能靠 margin 让出状态栏
  const safeAreaStyle = useMemo(
    () => (IOS ? undefined : { marginTop: statusBarHeight }),
    [statusBarHeight]
  )
  const webViewStyle = useMemo(
    () =>
      stl(styles.webView, {
        paddingTop: IOS ? statusBarHeight : undefined,
        backgroundColor: statusBarColor || DEFAULT_PAGE_BACKGROUND
      }),
    [statusBarHeight, statusBarColor]
  )

  return (
    <SafeAreaView style={safeAreaStyle} forceInset={FORCE_INSET}>
      <WebViewComp
        ref={webViewRef}
        style={webViewStyle}
        allowFileAccess
        thirdPartyCookiesEnabled={false}
        originWhitelist={['*']}
        source={source}
        androidLayerType='hardware'
        {...other}
      />
    </SafeAreaView>
  )
}

export default observer(WebView)
