/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 08:50:00
 *
 * Live2D 资源代理 (路径内携带作用域签名, 供 SDK 继承给相对资源)
 */
import { proxyAsset } from '../../shared/proxy'
import { hmacSign, safeEqual } from '../../shared/sign'
import { LAIN_SECRET_NAME } from '../constants'

/** Live2D 资源代理路径前缀 */
export const LIVE2D_PREFIX = '/wrapped/live2d/'

/** Live2D 资源签名路径 */
const LIVE2D_SIGN_PATH = '/wrapped/live2d'

/** Live2D 资源上游 (bgm.tv 官方模型与语音) */
const LIVE2D_UPSTREAM = 'https://bgm.tv'

/** 路径签名长度 */
const LIVE2D_SIGN_LENGTH = 16

/**
 * Live2D 资源代理
 * - 路径形如 /wrapped/live2d/<token>/img/musume_2d/..., token 为 LIVE2D_SIGN_PATH 的 HMAC 签名
 * - 仅允许 bgm.tv 官方模型目录与语音路径, 模型 JSON 内的相对地址继承同一代理路径
 */
export async function handleLive2D(request, url, env, ctx) {
  const secret = env[LAIN_SECRET_NAME]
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

  const expected = await hmacSign(secret, LIVE2D_SIGN_PATH, LIVE2D_SIGN_LENGTH)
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
