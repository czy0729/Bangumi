/*
 * @Author: czy0729
 * @Date: 2022-08-06 12:40:56
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 00:55:10
 */
import { WEB } from '@constants/device'
import { syncSystemStore, syncUserStore } from '../async'
import { createLogger } from '../dev'
import { isDevtoolsOpen } from '../dom'
import { normalizeSetCookie } from '../proxy/set-cookie'
import { urlStringify } from '../utils'

const { err, log } = createLogger('@utils/fetch', 'log')

export { queue } from '../utils/queue'
export { err, log }

/** 接口某些字段为空返回 null, 影响到 es6 函数初始值的正常使用, 统一处理成空字符串 */
export function safe(data: { [x: string]: any }) {
  if (data instanceof Object) Object.keys(data).forEach(k => (data[k] = safe(data[k])))
  return data === null ? '' : data
}

/** 修复 cookie 写法 */
export function safeCookie(cookie: string) {
  if (!cookie) return cookie

  return cookie
    .split(';')
    .map(item => item.trim())
    .filter(item => item !== 'undefined')
    .join('; ')
}

/** 检查请求是否被拒绝 */
export function checkDenied(_url: string, isGet: boolean): void {
  if (isDevtoolsOpen()) throw new Error('denied')
  const { workerProxy } = syncSystemStore().setting
  if (WEB && !isGet && !workerProxy) throw new Error('denied')
}

/** 构建 GET 请求 URL */
export function buildGetUrl(url: string, body: Record<string, any>): string {
  const separator = url.includes('?') ? '&' : '?'
  return `${url}${separator}${urlStringify(body)}`
}

/** 处理 cookie 中的 chii_cookietime */
export function normalizeCookieTime(cookie: string): string {
  if (!cookie) return cookie
  if (cookie.includes('chii_cookietime=0')) {
    return cookie.replace('chii_cookietime=0', 'chii_cookietime=2592000')
  }
  if (!cookie.includes('chii_cookietime=2592000')) {
    return `${cookie}; chii_cookietime=2592000;`
  }
  return cookie
}

/** 构建 cookie 请求头 */
export function buildCookieHeaders(
  url: string,
  cookie?: string,
  extraHeaders?: Record<string, string>
): Record<string, string> {
  if (url.startsWith('!')) return {}

  const { cookie: userCookie, setCookie, userAgent } = syncUserStore().userCookie

  // setCookie 可能是历史脏数据 (整行 Set-Cookie / 数组串含 Path | Domain), 先规范成键值对
  const safeSetCookie = normalizeSetCookie(setCookie)
  const cookieValue = cookie
    ? `${userCookie} ${cookie} ${safeSetCookie}`
    : `; ${userCookie}; ${safeSetCookie}`

  return {
    'User-Agent': userAgent,
    Cookie: normalizeCookieTime(cookieValue),
    ...extraHeaders
  }
}
