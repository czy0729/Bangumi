/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 全屏烟花动画
 */
import { StyleSheet, View } from 'react-native'
import { WebView } from 'react-native-webview'
import { useStableFn } from '@utils/hooks'
import { useFireworks } from './hooks'
import { styles } from './styles'

import type { WebViewMessageEvent } from 'react-native-webview'
import type { Props } from './types'

export default function Fireworks(props: Props) {
  const { source, receive } = useFireworks(props)
  const handleMessage = useStableFn((event: WebViewMessageEvent) => {
    receive(event.nativeEvent.data)
  })

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents='none'
      accessibilityElementsHidden
      importantForAccessibility='no-hide-descendants'
    >
      <WebView
        style={styles.canvas}
        containerStyle={styles.canvas}
        source={source}
        originWhitelist={['*']}
        scrollEnabled={false}
        bounces={false}
        onMessage={handleMessage}
        onError={props.onFinish}
        onContentProcessDidTerminate={props.onFinish}
        onRenderProcessGone={props.onFinish}
      />
    </View>
  )
}
