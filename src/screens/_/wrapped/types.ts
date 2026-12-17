/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 04:15:00
 *
 * wrapped 模块通用类型
 */
import type { GetRouteParams, RouteAward } from '@types'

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
}

export type WrappedProxyContext = { base: string; secret: string } | null

/** wrapped 年度配置 */
export type WrappedEdition = {
  /** 年份 */
  year: string

  /** 年鉴首页地址 */
  baseUri: string

  /** 是否当前年鉴地址 */
  isUri: (uri: string) => boolean
}
