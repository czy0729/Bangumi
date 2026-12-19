/*
 * @Author: czy0729
 * @Date: 2026-05-30 08:02:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 10:00:00
 *
 * lain 资源代理 Worker 入口 (协议检查 / CORS 预检 / 路由分派)
 */
import { corsHeaders } from '../shared/cors'
import { AWARD_2025_PREFIX, handleAward2025 } from './routes/award-2025'
import { handleLain } from './routes/lain'
import { handleLive2D, LIVE2D_PREFIX } from './routes/live-2d'
import { handleWrapped, WRAPPED_PREFIX } from './routes/wrapped'

/** 路由表 (前缀匹配, 按优先级排列; /wrapped/live2d/ 需排在 /wrapped/ 之前) */
const ROUTES = [
  [AWARD_2025_PREFIX, handleAward2025],
  [LIVE2D_PREFIX, handleLive2D],
  [WRAPPED_PREFIX, handleWrapped]
]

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

    const matched = ROUTES.find(([prefix]) => url.pathname.startsWith(prefix))
    if (matched) {
      return matched[1](request, url, env, ctx)
    }

    return handleLain(request, url, env, ctx)
  }
}
