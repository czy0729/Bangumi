/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 06:55:49
 *
 * wrapped 模块通用类型
 */
import type { WebView } from 'react-native-webview'
import type { ScreenStatusBarIntent } from '@utils/status-bar'
import type { GetRouteParams, Navigation, Ref, RouteAward } from '@types'

export type Params = GetRouteParams<RouteAward>

export type MessageData = {
  /** 点击的链接 */
  href?: string

  /** 点击节点的 html */
  innerHTML?: string

  /** 下一个兄弟节点的 html */
  nextInnerHTML?: string

  /** 同源页面地址 */
  url?: string

  /** 动态图片原地址 */
  src?: string

  /** 待保存图片的 base64 Data URL */
  dataUrl?: string

  /** 待保存图片的文件名 */
  name?: string

  /** 待保存图片的标题 */
  title?: string

  /** 当前页面是否深色背景 */
  dark?: boolean

  /** 当前页面背景颜色 */
  color?: string

  /** 网页 rAF 暂停状态回执 */
  paused?: boolean
}

export type WrappedProxyContext = { base: string; secret: string } | null

/** wrapped HTML 转换选项 */
export type WrappedTransformOptions = {
  /** 是否注入 rAF 暂停控制 */
  pause?: boolean
}

/** wrapped 年度配置 */
export type WrappedEdition = {
  /** 年份 */
  year: string

  /** 年鉴首页地址 */
  baseUri: string

  /** 是否当前年鉴地址 */
  isUri: (uri: string) => boolean

  /** 自定义 HTML 处理 (缺省使用通用 wrapped 处理) */
  transformHtml?: (rawHtml: string, options: WrappedTransformOptions) => string

  /** 页面失焦时是否冻结 React 树, 缺省跟随全局设置 */
  freezeOnBlur?: boolean

  /** 是否在失焦或跳转客户端页时暂停网页 rAF 动画 */
  pauseOnBlur?: boolean

  /** 上下安全区背景色; 设置后 WebView 不进入顶部/底部安全区, 安全区填充该颜色 */
  safeAreaBackground?: string

  /** 固定状态栏文字样式 (设置后忽略网页主题上报) */
  statusBarIntent?: ScreenStatusBarIntent
}

/** wrapped 网页暂停控制参数 */
export type UseWrappedPauseOptions = {
  /** 是否启用暂停控制 */
  enabled: boolean

  /** 导航对象 */
  navigation: Navigation

  /** webview 节点引用 */
  webViewRef: Ref<WebView<{}>>
}

/** wrapped 网页暂停控制返回值 */
export type UseWrappedPauseResult = {
  /** 立即暂停网页渲染 */
  pause: () => void

  /** 立即恢复网页渲染 */
  resume: () => void

  /** 等网页暂停回执后再执行回调 */
  pauseThenRun: (callback: () => void) => void

  /** 处理网页 paused 回执 */
  handlePausedMessage: (paused?: boolean) => void

  /** 网页加载完成后若页面未聚焦则暂停 */
  pauseIfInactive: () => void
}
