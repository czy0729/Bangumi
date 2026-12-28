/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 图片请求地址、请求头、回退地址与本次运行失败记录
 */
import { ensureCacheLimit } from '@utils/cache'
import { getDirectImageUri, resolveImageUri } from '@utils/image'
import { OSS_MEGMA_PREFIX } from '../image/ds'
import { checkLocalError, computeHeaders, getRecoveryBgmCover } from '../image/utils'

import type { ImageSource } from '@types'
import type { Props, Request } from './types'

/** 本次运行内探测或刷新失败的地址, 后续直接回退或跳过探测 */
const sessionFailures = new Set<string>()

const SESSION_FAILURE_LIMIT = 200

export function getFallback({ src, fallbackSrc, width, height, size }: Props) {
  const fallback =
    fallbackSrc ||
    (typeof src === 'string' && src.includes(OSS_MEGMA_PREFIX)
      ? getRecoveryBgmCover(src, width, height, size)
      : undefined)
  if (!fallback || getDirectImageUri(fallback) === getDirectImageUri(src)) return undefined
  return fallback
}

export function isSourceArray(src: Props['src']): src is Extract<ImageSource, readonly unknown[]> {
  return Array.isArray(src)
}

export function markSessionFailure(src: string) {
  sessionFailures.add(src)
  ensureCacheLimit(sessionFailures, SESSION_FAILURE_LIMIT)
}

export function hasSessionFailure(src: string) {
  return sessionFailures.has(src)
}

export function initialRequest(props: Props, attempt: number = 0): Request {
  const { src, cache } = props
  if (typeof src === 'string' && (hasSessionFailure(src) || (cache && checkLocalError(src)))) {
    const fallback = getFallback(props)
    if (fallback) return { uri: fallback, stage: 'fallback', attempt }
  }
  return { uri: src, stage: 'primary', attempt }
}

function origin(uri: string) {
  return getDirectImageUri(uri)
    .match(/^https?:\/\/[^/?#]+/i)?.[0]
    .toLowerCase()
}

export function requestHeaders({ src, headers }: Props, uri: Props['src']) {
  if (typeof uri !== 'string') return headers
  // 自定义请求头只随原地址或同源回退地址发送, 代理鉴权按当前地址生成
  if (!headers || src === uri) return computeHeaders(uri, headers)
  const from = typeof src === 'string' && origin(src)
  return computeHeaders(uri, from && from === origin(uri) ? headers : undefined)
}

export function imageSource(uri: Props['src'], headers: Props['headers']): ImageSource {
  if (typeof uri === 'string') return { uri: resolveImageUri(uri), headers }
  if (uri && typeof uri === 'object' && !isSourceArray(uri) && headers) {
    return { ...uri, headers: { ...uri.headers, ...headers } }
  }
  return uri
}

export function refreshUri(uri: string) {
  const [url, fragment] = uri.split('#', 2)
  return `${url}${url.includes('?') ? '&' : '?'}ts=${Math.floor(Date.now() / 1000)}${
    fragment ? `#${fragment}` : ''
  }`
}
