/*
 * @Author: czy0729
 * @Date: 2026-12-19 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 10:00:00
 *
 * 通用 API 代理 Worker 入口 (协议检查 / 预检 / 鉴权 / 请求转发)
 */
import { proxyCorsHeaders } from '../shared/cors'
import {
  ALLOWED_UPSTREAMS,
  BLOCKED_IP,
  RESTRICTED_UPSTREAMS,
  WORKER_SECRET_NAME
} from './constants'
import { buildUpstreamRequest } from './request'
import { buildProxyResponse } from './response'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    // HTTP -> HTTPS 重定向
    if (url.protocol === 'http:') {
      url.protocol = 'https:'
      return Response.redirect(url.toString(), 301)
    }

    // CORS 预检
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: proxyCorsHeaders(request.headers.get('origin')) })
    }

    // 密钥验证
    const secret = env[WORKER_SECRET_NAME]
    if (secret) {
      const key = request.headers.get('x-proxy-key')
      if (key !== secret) {
        return new Response('Forbidden: invalid proxy key.', { status: 403 })
      }
    }

    // IP 封禁
    const ip = request.headers.get('cf-connecting-ip')
    if (BLOCKED_IP.includes(ip)) {
      return new Response('Access denied: IP blocked.', { status: 403 })
    }

    // 上游域名校验
    const upstreamHost = request.headers.get('x-upstream')
    if (!upstreamHost || !ALLOWED_UPSTREAMS.includes(upstreamHost)) {
      return new Response('Forbidden: invalid or missing x-upstream header.', { status: 403 })
    }

    const restricted = RESTRICTED_UPSTREAMS.get(upstreamHost)
    if (restricted && (request.method !== restricted.method || url.pathname !== restricted.path)) {
      return new Response('Forbidden: invalid upstream path.', { status: 403 })
    }

    const { upstreamUrl, noRedirect, init } = buildUpstreamRequest(request, upstreamHost, url)
    const response = await fetch(upstreamUrl, init)
    return buildProxyResponse(request, upstreamUrl, response, noRedirect)
  }
}
