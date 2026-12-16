/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 01:49:48
 *
 * wrapped 模块通用配置
 */

/** 代理签名缓存 key 上限 */
export const SIGN_CACHE_MAX = 1000

/** 代理路径签名长度 */
export const SIGN_LENGTH = 16

/** 代理路径前缀, 与 workers/cf/lain.js 一致 */
export const WRAPPED_PROXY_PREFIX = '/wrapped'

/** 年鉴 html 缓存条数上限 */
export const HTML_CACHE_LIMIT = 3

/** 状态栏默认样式 */
export const DEFAULT_STATUS_BAR_STYLE = 'dark-content' as const

/** 状态栏默认背景色 */
export const DEFAULT_PAGE_BACKGROUND = '#0e0c17'

/** 页面埋点事件 */
export const EVENT = {
  /** 页面 */
  screen: '年鉴',

  /** 条目跳转 */
  id: '年鉴.跳转',

  /** 加载失败 */
  error: '年鉴.错误',

  /** 使用浏览器打开 */
  browser: '年鉴.浏览器打开'
} as const
