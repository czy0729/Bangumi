/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 08:50:00
 *
 * 2026 社区年鉴专用资源代理 (查询参数 v 携带 pathname 的 HMAC 签名)
 */
import { getAcceptCategory, proxyAsset } from '../../shared/proxy'
import { hmacSign, safeEqual } from '../../shared/sign'
import { isAllowedBgmPath, isAllowedLainPath } from '../../shared/whitelist'
import { LAIN_SECRET_NAME } from '../constants'

/** 2026 社区年鉴专用路径前缀 */
export const WRAPPED_PREFIX = '/wrapped/'

/** 2026 社区年鉴签名长度 */
const WRAPPED_SIGN_LENGTH = 16

/**
 * 2026 社区年鉴专用资源代理
 * - 允许 lain.bgm.tv 图片、bgm.tv/img 图片、Live2D SDK 脚本与 jQuery, 路径白名单校验
 * - 使用 LAIN_SECRET 对完整 pathname 做 HMAC-SHA256 签名 (16 位)
 * - 响应仅允许 image/* 与 JavaScript, 独立 Cache API 缓存
 */
export async function handleWrapped(request, url, env, ctx) {
  const secret = env[LAIN_SECRET_NAME]
  if (!secret) {
    return new Response('Forbidden', { status: 403 })
  }

  const token = url.searchParams.get('v')
  if (!token) {
    return new Response('Forbidden', { status: 403 })
  }

  const expected = await hmacSign(secret, url.pathname, WRAPPED_SIGN_LENGTH)
  if (!safeEqual(token, expected)) {
    return new Response('Forbidden', { status: 403 })
  }

  const upstream = resolveWrappedUpstream(url)
  if (!upstream) {
    return new Response('Not Found', { status: 404 })
  }

  const cleanSearch = new URLSearchParams(url.search)
  cleanSearch.delete('v')
  const searchStr = cleanSearch.toString()
  const upstreamUrl = `${upstream.origin}${upstream.pathname}${searchStr ? `?${searchStr}` : ''}`

  const acceptCategory = getAcceptCategory(request)
  const cacheKey = new Request(
    `${url.origin}/__wrapped_cache/${acceptCategory}${url.pathname}${
      searchStr ? `?${searchStr}` : ''
    }`,
    { method: 'GET' }
  )

  return proxyAsset(request, ctx, {
    upstreamUrl,
    cacheKey,
    acceptDefault: 'image/*',
    isAllowedType: type => type.startsWith('image/') || type.includes('javascript')
  })
}

/** 解析 2026 社区年鉴上游地址 (只允许图片、Live2D SDK 脚本与 jQuery) */
function resolveWrappedUpstream(url) {
  const rest = url.pathname.slice(WRAPPED_PREFIX.length)

  if (rest.startsWith('lain/')) {
    const path = `/${rest.slice(5)}`
    if (!isAllowedLainPath(path)) return null
    return { origin: 'https://lain.bgm.tv', pathname: path }
  }

  if (rest === 'pkg/jquery@3.6.0/dist/jquery.min.js') {
    return { origin: 'https://unpkg.com', pathname: '/jquery@3.6.0/dist/jquery.min.js' }
  }

  if (rest.startsWith('bgm/')) {
    const path = `/${rest.slice(4)}`
    if (path === '/js/oml-cubism4.min.js') return { origin: 'https://bgm.tv', pathname: path }
    if (!isAllowedBgmPath(path)) return null
    return { origin: 'https://bgm.tv', pathname: path }
  }

  return null
}
