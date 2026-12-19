/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 06:56:19
 *
 * wrapped 通用地址解析与代理资源改写
 */
import { ensureCacheLimit } from '@utils/cache'
import { getSupporterConfig } from '@utils/kv/worker'
import { getProxyStrategy } from '@utils/proxy'
import { getDomain, getPathname } from '@utils/proxy/url-utils'
import { hmacSHA256 } from '@utils/thirdParty/crypto'
import { SIGN_CACHE_MAX, SIGN_LENGTH, WRAPPED_PROXY_PREFIX } from './ds'

import type { WrappedProxyContext } from './types'

/** bgm 站域名 */
export const WRAPPED_BGM_HOSTS = ['bgm.tv', 'www.bgm.tv', 'bangumi.tv', 'chii.in']

/** lain 图片域名 */
export const WRAPPED_LAIN_HOSTS = ['lain.bgm.tv', 'lain.bangumi.tv']

/** 代理签名缓存 */
const signCache = new Map<string, string>()

/** 构建 wrapped 报告地址 */
export function buildWrappedUri(baseUri: string, userId?: string | number) {
  const value = String(userId ?? '').trim()
  return value && value !== '0' ? `${baseUri}u/${encodeURIComponent(value)}` : baseUri
}

/** 是否指定 wrapped 域名地址 */
export function isWrappedDomainUri(uri: string, domain: string) {
  return !!uri && getDomain(uri).toLowerCase() === domain
}

/** 规范化地址用于比较 (去 hash / 末尾斜杠 / host 小写) */
export function normalizeWrappedUrl(url: string) {
  try {
    const parsed = new URL(url)
    const pathname = parsed.pathname.replace(/\/+$/, '') || '/'
    return `${parsed.protocol}//${parsed.host.toLowerCase()}${pathname}${parsed.search}`
  } catch {
    return url
  }
}

/** 是否允许的 lain 图片路径 (与 workers/cf/lain.js 保持一致) */
function isAllowedLainPath(pathname: string) {
  if (!pathname || pathname.includes('%') || pathname.includes('..') || pathname.includes('//')) {
    return false
  }
  const match = pathname.match(/^\/(?:r\/[A-Za-z0-9]+\/)?pic\/([A-Za-z0-9._~/-]+)$/)
  return !!match && !match[1].endsWith('/')
}

/** 是否允许的 bgm.tv 图片路径 (与 workers/cf/lain.js 保持一致) */
function isAllowedBgmPath(pathname: string) {
  if (!pathname || pathname.includes('%') || pathname.includes('..') || pathname.includes('//')) {
    return false
  }
  return /^\/img\/[A-Za-z0-9._~/-]+\.(?:gif|png|jpe?g|webp|svg)$/i.test(pathname)
}

/** 解析图片地址 */
function parseImageUrl(
  src: string
): { type: 'lain' | 'bgm'; pathname: string; search: string } | null {
  const match = String(src || '')
    .trim()
    .match(/^(?:https?:)?\/\/([^/?#]+)([^?#]*)(\?[^#]*)?/i)
  if (!match) return null

  const host = match[1].toLowerCase().split(':')[0]
  let pathname = match[2] || ''
  if (!pathname.startsWith('/')) pathname = `/${pathname}`
  const search = match[3] || ''

  if (WRAPPED_LAIN_HOSTS.includes(host)) {
    if (!isAllowedLainPath(pathname)) return null
    return { type: 'lain', pathname, search }
  }
  if (WRAPPED_BGM_HOSTS.includes(host) && isAllowedBgmPath(pathname)) {
    return { type: 'bgm', pathname, search }
  }
  return null
}

/** 去掉 bgm 站域名前缀, 返回路径与查询串 */
export function stripWrappedBgmHost(url: string) {
  const match = String(url || '')
    .trim()
    .match(/^(?:https?:)?\/\/([^/?#]+)([^?#]*)(\?[^#]*)?/i)
  if (!match) return url

  const host = match[1].toLowerCase().split(':')[0]
  if (!WRAPPED_BGM_HOSTS.includes(host)) return url

  return `${match[2] || '/'}${match[3] || ''}`
}

/**
 * 是否启用社区年鉴图片代理
 * - 直连与 ECH 策略下 WebView 无法复用客户端代理链路, 非直连统一走专用图片节点
 */
/** 获取当前图片代理上下文, 未启用或未配置节点时返回 null */
export function getWrappedProxyContext(): WrappedProxyContext {
  const strategy = getProxyStrategy()
  // 只区分是否直连, 非直连统一使用作者内置 CF 节点
  if (strategy.disabled && !strategy.ech) return null

  const { lainHost, lainSecret } = getSupporterConfig()
  if (!lainHost || !lainSecret) return null

  return { base: lainHost.replace(/\/$/, ''), secret: lainSecret }
}

/** 是否启用社区年鉴图片代理 */
export function isWrappedImageProxyEnabled() {
  return !!getWrappedProxyContext()
}

/** 从 wrapped 地址提取年份 */
export function getWrappedYear(uri: string, fallbackYear: string) {
  const match = getPathname(uri).match(/^\/(\d{4})(?:\/|$)/)
  return match ? match[1] : fallbackYear
}

/** 计算 wrapped 代理路径签名 */
export function getWrappedProxySign(pathname: string, secret: string) {
  const key = `${secret}|${pathname}`
  const cached = signCache.get(key)
  if (cached) return cached

  const sign = hmacSHA256(pathname, secret).slice(0, SIGN_LENGTH)
  signCache.set(key, sign)
  ensureCacheLimit(signCache, SIGN_CACHE_MAX)
  return sign
}

/** 代理上下文缓存键 (不暴露明文密钥) */
export function getWrappedProxyKey(context: WrappedProxyContext = getWrappedProxyContext()) {
  if (!context) return 'direct'

  return `${context.base}|${getWrappedProxySign(context.base, context.secret)}`
}

/**
 * 将图片地址改写为专用代理地址
 * - 直连用户原样返回
 * - 仅改写 lain.bgm.tv 与 bgm.tv/img/ 图片
 */
export function getWrappedImageUrl(src: string, context?: WrappedProxyContext) {
  const proxy = context === undefined ? getWrappedProxyContext() : context
  if (!src || !proxy) return src

  const parsed = parseImageUrl(src)
  if (!parsed) return src

  const pathname = `${WRAPPED_PROXY_PREFIX}/${parsed.type}${parsed.pathname}`
  const sign = getWrappedProxySign(pathname, proxy.secret)
  const search = parsed.search || ''

  return `${proxy.base}${pathname}${search}${search ? '&' : '?'}v=${sign}`
}
