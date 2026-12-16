/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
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

  /** 表单请求方法与数据 */
  method?: string
  data?: Record<string, string | number | boolean | string[]>

  /** 动态图片原地址 */
  src?: string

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
