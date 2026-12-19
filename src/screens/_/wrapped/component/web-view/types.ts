/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 */
import type { WebView, WebViewMessageEvent, WebViewProps } from 'react-native-webview'
import type { Ref } from '@types'

export type Props = Pick<WebViewProps, 'onShouldStartLoadWithRequest'> & {
  /** webview 源 */
  source: {
    /** 处理后的 html */
    html: string

    /** 基础地址 */
    baseUrl: string
  }

  /** webview 节点引用 */
  webViewRef?: Ref<WebView<{}>>

  /** 状态栏背景色 */
  statusBarColor?: string

  /** 上下安全区背景色; 设置后 WebView 避开顶部/底部安全区, 安全区填充该颜色 */
  safeAreaBackground?: string

  /** 加载完成 */
  onLoad: () => void

  /** 加载失败 */
  onError: () => void

  /** webview 消息 */
  onMessage: (event: WebViewMessageEvent) => void
}
