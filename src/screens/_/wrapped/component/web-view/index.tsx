/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * 2026 社区年鉴 WebView
 */
import WebViewComp from 'react-native-webview'
import { observer } from 'mobx-react'
import { SafeAreaView } from '@_'
import { stl } from '@utils'
import { useInsets } from '@utils/hooks'
import { DEFAULT_PAGE_BACKGROUND } from '../../ds'
import { styles } from './styles'

import type { Props } from './types'

const FORCE_INSET = {
  top: 'never',
  bottom: 'never'
} as const

function WebView({ source, webViewRef, statusBarColor, onSubmit: _onSubmit, ...other }: Props) {
  const { statusBarHeight } = useInsets()
  void _onSubmit

  return (
    <SafeAreaView forceInset={FORCE_INSET}>
      <WebViewComp
        ref={webViewRef}
        style={stl(styles.webView, {
          paddingTop: statusBarHeight,
          backgroundColor: statusBarColor || DEFAULT_PAGE_BACKGROUND
        })}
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
