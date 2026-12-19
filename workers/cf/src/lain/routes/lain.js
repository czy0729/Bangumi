/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 08:50:00
 *
 * lain.bgm.tv 根路径代理 (查询参数 v 携带 pathname 的 HMAC 签名)
 */
import { hmacSign, safeEqual } from '../../shared/sign'
import { LAIN_SECRET_NAME } from '../constants'

/** 允许的上游域名白名单 */
const UPSTREAM = 'https://lain.bgm.tv'

/** 代理根路径请求 */
export async function handleLain(request, url, env, ctx) {
  // ── 鉴权: 验证 ?v= 参数 (HMAC-SHA256 of pathname) ──
  const secret = env[LAIN_SECRET_NAME]
  if (secret) {
    const token = url.searchParams.get('v')
    if (!token) {
      return new Response('Forbidden', { status: 403 })
    }
    const expected = await hmacSign(secret, url.pathname)
    if (!safeEqual(token, expected)) {
      return new Response('Forbidden', { status: 403 })
    }
  }

  // 构造上游 URL (去掉 ?v= 参数)
  const cleanSearch = new URLSearchParams(url.search)
  cleanSearch.delete('v')
  const searchStr = cleanSearch.toString()
  const upstreamUrl = `${UPSTREAM}${url.pathname}${searchStr ? `?${searchStr}` : ''}`

  // ── Cache API: 用干净的路径作为缓存键 (不含 ?v=) ──
  const cache = caches.default
  const cacheKey = new Request(`${url.origin}${url.pathname}${searchStr ? `?${searchStr}` : ''}`, {
    method: 'GET'
  })
  let response = await cache.match(cacheKey)

  if (response) {
    // 边缘缓存命中, 直接返回
    return response
  }

  // 发起上游请求
  const headers = new Headers()
  headers.set('Accept', request.headers.get('Accept') || 'image/*')
  headers.set('User-Agent', request.headers.get('User-Agent') || 'Bangumi32-Proxy')

  const acceptEncoding = request.headers.get('Accept-Encoding')
  if (acceptEncoding) headers.set('Accept-Encoding', acceptEncoding)

  response = await fetch(upstreamUrl, {
    method: 'GET',
    headers,
    cf: {
      cacheTtl: 86400 * 30, // Cloudflare 边缘缓存 30 天
      cacheEverything: true
    }
  })

  // 上游返回错误时直接透传
  if (!response.ok && response.status !== 304) {
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText
    })
  }

  // 构造可缓存的响应
  const respHeaders = new Headers(response.headers)
  respHeaders.set('Cache-Control', 'public, max-age=31536000, immutable')
  respHeaders.set('Access-Control-Allow-Origin', '*')

  const cacheableResponse = new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: respHeaders
  })

  // 写入 Cache API (fire-and-forget)
  ctx.waitUntil(cache.put(cacheKey, cacheableResponse.clone()))

  return cacheableResponse
}
