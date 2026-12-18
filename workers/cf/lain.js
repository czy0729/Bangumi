/*
 * @Author: czy0729
 * @Date: 2026-05-30 08:02:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 01:50:48
 */

/** 允许的上游域名白名单 */
const UPSTREAM = 'https://lain.bgm.tv'

/** 机密键名 */
const SECRET_NAME = 'LAIN_SECRET'

/** 2026 社区年鉴专用路径前缀 */
const WRAPPED_PREFIX = '/wrapped/'

/** Live2D 资源代理路径前缀 */
const LIVE2D_PREFIX = '/wrapped/live2d/'

/** Live2D 资源签名路径 */
const LIVE2D_SIGN_PATH = '/wrapped/live2d'

/** Live2D 资源上游 (bgm.tv 官方模型与语音) */
const LIVE2D_UPSTREAM = 'https://bgm.tv'

/** 2026 社区年鉴签名长度 */
const WRAPPED_SIGN_LENGTH = 16

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)

    // HTTP -> HTTPS 重定向
    if (url.protocol === 'http:') {
      url.protocol = 'https:'
      return Response.redirect(url.toString(), 301)
    }

    // CORS 预检 (浏览器预检不带查询参数, 跳过鉴权)
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders(request.headers.get('origin')) })
    }

    // 只允许 GET/HEAD
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response('Method Not Allowed', { status: 405 })
    }

    // Live2D 资源代理 (路径内携带作用域签名, 供 SDK 继承给相对资源)
    if (url.pathname.startsWith(LIVE2D_PREFIX)) {
      return handleLive2D(request, url, env, ctx)
    }

    // 2026 社区年鉴专用资源代理 (独立路径、独立签名长度、上游路径白名单)
    if (url.pathname.startsWith(WRAPPED_PREFIX)) {
      return handleWrapped(request, url, env, ctx)
    }

    // ── 鉴权: 验证 ?v= 参数 (HMAC-SHA256 of pathname) ──
    const secret = env[SECRET_NAME]
    if (secret) {
      const token = url.searchParams.get('v')
      if (!token) {
        return new Response('Forbidden', { status: 403 })
      }
      const expected = await hmacSign(secret, url.pathname)
      if (token !== expected) {
        return new Response('Forbidden', { status: 403 })
      }
    }

    // 构造上游 URL (去掉 ?v= 参数)
    const cleanSearch = url.searchParams
    cleanSearch.delete('v')
    const searchStr = cleanSearch.toString()
    const upstreamUrl = `${UPSTREAM}${url.pathname}${searchStr ? `?${searchStr}` : ''}`

    // ── Cache API: 用干净的路径作为缓存键 (不含 ?v=) ──
    const cache = caches.default
    const cacheKey = new Request(
      `${url.origin}${url.pathname}${searchStr ? `?${searchStr}` : ''}`,
      {
        method: 'GET'
      }
    )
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
}

/** CORS 响应头 */
function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': '*',
    Vary: 'Origin'
  }
}

/**
 * Live2D 资源代理
 * - 路径形如 /wrapped/live2d/<token>/img/musume_2d/..., token 为 LIVE2D_SIGN_PATH 的 HMAC 签名
 * - 仅允许 bgm.tv 官方模型目录与语音路径, 模型 JSON 内的相对地址继承同一代理路径
 */
async function handleLive2D(request, url, env, ctx) {
  const secret = env[SECRET_NAME]
  if (!secret) {
    return new Response('Forbidden', { status: 403 })
  }

  const rest = url.pathname.slice(LIVE2D_PREFIX.length)
  const slash = rest.indexOf('/')
  const token = slash === -1 ? rest : rest.slice(0, slash)
  const assetPath = slash === -1 ? '' : `/${rest.slice(slash + 1)}`
  if (!token) {
    return new Response('Forbidden', { status: 403 })
  }

  const expected = await hmacSign(secret, LIVE2D_SIGN_PATH, WRAPPED_SIGN_LENGTH)
  if (!safeEqual(token, expected)) {
    return new Response('Forbidden', { status: 403 })
  }

  if (!isAllowedLive2DPath(assetPath)) {
    return new Response('Not Found', { status: 404 })
  }

  const cleanSearch = new URLSearchParams(url.search)
  cleanSearch.delete('v')
  const searchStr = cleanSearch.toString()
  const upstreamUrl = `${LIVE2D_UPSTREAM}${assetPath}${searchStr ? `?${searchStr}` : ''}`
  const cacheKey = new Request(
    `${url.origin}/__wrapped_live2d_cache${url.pathname}${searchStr ? `?${searchStr}` : ''}`,
    { method: 'GET' }
  )

  return proxyAsset(request, ctx, {
    upstreamUrl,
    cacheKey,
    acceptDefault: '*/*',
    isAllowedType: type =>
      type.startsWith('image/') ||
      type.startsWith('audio/') ||
      type.startsWith('application/octet-stream') ||
      type.includes('json')
  })
}

/** 是否允许的 Live2D 资源路径 (bgm.tv 官方模型目录与语音) */
function isAllowedLive2DPath(path) {
  if (!path || path.includes('%') || path.includes('..') || path.includes('//')) return false
  if (/^\/img\/ukagaka_voice\/wave\d+\.wav$/i.test(path)) return true
  return /^\/img\/musume_2d(?:_2026|_black_2026)?\/[A-Za-z0-9._~/-]+\.(?:json|moc3|png)$/i.test(
    path
  )
}

/**
 * 2026 社区年鉴专用资源代理
 * - 允许 lain.bgm.tv 图片、bgm.tv/img 图片、Live2D SDK 脚本与 jQuery, 路径白名单校验
 * - 使用 LAIN_SECRET 对完整 pathname 做 HMAC-SHA256 签名 (16 位)
 * - 响应仅允许 image/* 与 JavaScript, 独立 Cache API 缓存
 */
async function handleWrapped(request, url, env, ctx) {
  const secret = env[SECRET_NAME]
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

  const accept = (request.headers.get('Accept') || 'image/*').trim().toLowerCase()
  const acceptCategory = accept.includes('image/avif')
    ? 'avif'
    : accept.includes('image/webp')
    ? 'webp'
    : 'default'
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

/** 代理上游资源并写入 Cache API (上游地址需由调用方完成白名单解析) */
async function proxyAsset(request, ctx, { upstreamUrl, cacheKey, acceptDefault, isAllowedType }) {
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

  const cacheableResponse = new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: respHeaders
  })

  ctx.waitUntil(cache.put(cacheKey, cacheableResponse.clone()))
  return cacheableResponse
}

/** 取消上游响应体 */
async function cancelBody(response) {
  try {
    await response.body?.cancel?.()
  } catch {}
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

/** 是否允许的 lain 图片路径 */
function isAllowedLainPath(path) {
  if (!path || path.includes('%') || path.includes('..') || path.includes('//')) return false
  const match = path.match(/^\/(?:r\/[A-Za-z0-9]+\/)?pic\/([A-Za-z0-9._~/-]+)$/)
  return !!match && !match[1].endsWith('/')
}

/** 是否允许的 bgm.tv 图片路径 */
function isAllowedBgmPath(path) {
  if (!path || path.includes('%') || path.includes('..') || path.includes('//')) return false
  return /^\/img\/[A-Za-z0-9._~/-]+\.(?:gif|png|jpe?g|webp|svg)$/i.test(path)
}

/** 恒定时间字符串比较 */
function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

/** HMAC-SHA256 签名, 返回 hex 字符串 */
async function hmacSign(secret, pathname, length = 4) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(pathname))
  return Array.from(new Uint8Array(sig))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, length)
}
