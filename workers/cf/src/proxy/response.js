/*
 * @Author: czy0729
 * @Date: 2026-12-19 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 10:00:00
 *
 * 通用 API 代理 Worker 响应构造 (重定向拦截 / CORS / Set-Cookie 透传 / 头清理)
 */
import { proxyCorsHeaders } from '../shared/cors'

/**
 * 构造返回给客户端的响应
 *
 * @param request 客户端请求
 * @param upstreamUrl 上游请求地址
 * @param response 上游响应
 * @param noRedirect 是否拦截上游 30x 重定向
 */
export async function buildProxyResponse(request, upstreamUrl, response, noRedirect) {
  const reqOrigin = request.headers.get('origin')

  // 拦截 30x 重定向，转为 200 返回，通过 x-redirect-url 传递重定向地址
  if (noRedirect && [301, 302, 307, 308].includes(response.status)) {
    const redirectLocation = response.headers.get('Location')
    const redirectHeaders = new Headers(proxyCorsHeaders(reqOrigin))

    if (redirectLocation) {
      redirectHeaders.set('Location', redirectLocation)
      redirectHeaders.set('x-redirect-url', redirectLocation)
    }

    // 本分支自行构造响应头, 上游 30x 上的 cookie (如登录的 chii_auth) 需手动透传
    setCookieHeaders(redirectHeaders, response)

    return new Response(JSON.stringify({ location: redirectLocation }), {
      status: 200,
      headers: redirectHeaders
    })
  }

  const respHeaders = new Headers(response.headers)

  // buffer body 避免 RN axios redirect hang
  const body = await response.arrayBuffer()

  // 检测跟随重定向后 URL 是否变化
  const finalUrl = response.url
  if (noRedirect && finalUrl !== upstreamUrl) {
    respHeaders.set('x-redirect-url', finalUrl)
    respHeaders.set('Location', finalUrl)
  }

  // preserve redirect
  const location = respHeaders.get('Location')
  if (location) {
    respHeaders.set('Location', location)
  }

  // CORS
  for (const [key, value] of Object.entries(proxyCorsHeaders(reqOrigin))) {
    respHeaders.set(key, value)
  }

  // 防缓存
  respHeaders.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
  respHeaders.set('CDN-Cache-Control', 'no-store')

  // 移除 CSP
  respHeaders.delete('content-security-policy')
  respHeaders.delete('content-security-policy-report-only')
  respHeaders.delete('clear-site-data')

  // Set-Cookie 透传 (先删再写, 否则 new Headers 拷贝的合并值会与本处重复)
  respHeaders.delete('Set-Cookie')
  setCookieHeaders(respHeaders, response)

  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: respHeaders
  })
}

/**
 * 透传上游 Set-Cookie
 * - 逐条写入 Set-Cookie (客户端按数组读取)
 * - 额外写入合并头 x-set-cookie: 客户端若只读第一条 set-cookie 会丢 cookie (如 chii_sec_id), 合并头可避免
 */
function setCookieHeaders(target, response) {
  const setCookies = response.headers.getSetCookie?.()
  if (setCookies?.length) {
    for (const cookie of setCookies) {
      target.append('Set-Cookie', cookie)
    }
    target.set('x-set-cookie', setCookies.join(', '))
    return
  }

  const cookie = response.headers.get('Set-Cookie')
  if (cookie) {
    target.set('Set-Cookie', cookie)
    target.set('x-set-cookie', cookie)
  }
}
