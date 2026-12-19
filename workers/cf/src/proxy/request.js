/*
 * @Author: czy0729
 * @Date: 2026-12-19 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 10:00:00
 *
 * 通用 API 代理 Worker 上游请求构造 (头转换 / 清理代理头 / 重定向策略)
 */

/** 不向本机透传的代理请求头 */
const STRIPPED_HEADERS = [
  'x-upstream',
  'x-proxy-key',
  'x-cookie',
  'x-user-agent',
  'x-no-redirect',
  'host',
  'cf-connecting-ip',
  'cf-ipcountry',
  'cf-ray',
  'cf-visitor'
]

/**
 * 构造上游请求地址与 fetch 参数
 *
 * @param request 客户端请求
 * @param upstreamHost 已校验的上游域名
 * @param url 当前 Worker 请求 URL
 */
export function buildUpstreamRequest(request, upstreamHost, url) {
  const upstream = `https://${upstreamHost}`
  const upstreamUrl = `${upstream}${url.pathname}${url.search}`

  const headers = new Headers(request.headers)
  const customUserAgent = request.headers.get('x-user-agent')
  const customCookie = request.headers.get('x-cookie')
  const noRedirect = request.headers.get('x-no-redirect')

  if (customUserAgent) headers.set('User-Agent', customUserAgent)
  if (customCookie) headers.set('Cookie', customCookie)

  for (const name of STRIPPED_HEADERS) {
    headers.delete(name)
  }

  const init = {
    method: request.method,
    headers,
    body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
    redirect: noRedirect ? 'manual' : 'follow',
    cf: { cacheTtl: 0 }
  }

  return { upstreamUrl, noRedirect, init }
}
