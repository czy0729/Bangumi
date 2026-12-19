/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 08:50:00
 *
 * Worker 通用代理工具 (Cache API 代理 / Accept 分桶)
 */

/** 按客户端 Accept 划分缓存桶, 避免不同图片格式互相覆盖 */
export function getAcceptCategory(request) {
  const accept = (request.headers.get('Accept') || '').trim().toLowerCase()
  if (accept.includes('image/avif')) return 'avif'
  if (accept.includes('image/webp')) return 'webp'
  return 'default'
}

/** 代理上游资源并写入 Cache API (上游地址需由调用方完成白名单解析) */
export async function proxyAsset(
  request,
  ctx,
  { upstreamUrl, cacheKey, acceptDefault, isAllowedType, transformBody }
) {
  const method = request.method === 'HEAD' ? 'HEAD' : 'GET'
  const cache = caches.default
  if (method === 'GET') {
    const cached = await cache.match(cacheKey)
    if (cached) return cached
  }

  const headers = new Headers()
  headers.set('Accept', request.headers.get('Accept') || acceptDefault)
  headers.set('User-Agent', request.headers.get('User-Agent') || 'Bangumi32-Proxy')

  const response = await fetch(upstreamUrl, {
    method,
    headers
  })

  if (response.status === 304) {
    await cancelBody(response)
    return new Response(null, { status: 304 })
  }

  if (!response.ok) {
    await cancelBody(response)
    return new Response(null, {
      status: response.status,
      statusText: response.statusText
    })
  }

  const contentType = response.headers.get('Content-Type') || ''
  if (!isAllowedType(contentType.toLowerCase())) {
    await cancelBody(response)
    return new Response('Not Found', { status: 404 })
  }

  const respHeaders = new Headers()
  respHeaders.set('Content-Type', contentType)
  respHeaders.set('Cache-Control', 'public, max-age=31536000, immutable')
  respHeaders.set('Access-Control-Allow-Origin', '*')
  respHeaders.set('X-Content-Type-Options', 'nosniff')

  if (method === 'HEAD') {
    await cancelBody(response)
    return new Response(null, {
      status: response.status,
      statusText: response.statusText,
      headers: respHeaders
    })
  }

  let body = response.body
  if (transformBody) {
    body = transformBody(await response.text())
  }

  const cacheableResponse = new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: respHeaders
  })

  ctx.waitUntil(cache.put(cacheKey, cacheableResponse.clone()))
  return cacheableResponse
}

/** 取消上游响应体 */
export async function cancelBody(response) {
  try {
    await response.body?.cancel?.()
  } catch {}
}
