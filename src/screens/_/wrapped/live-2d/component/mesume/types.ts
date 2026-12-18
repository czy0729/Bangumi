/*
 * @Author: czy0729
 * @Date: 2026-03-12 22:50:46
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 03:35:03
 */
import type { WebView } from 'react-native-webview'

export type Props = {
  /** 列表拖拽中 */
  dragging: boolean

  /** WebView 实例引用回调 */
  forwardRef: (ref: WebView) => void

  /** WebView 加载完成 */
  loaded: boolean

  /** WebView 消息回调 (加载完成信号) */
  onMessage: () => void
}
