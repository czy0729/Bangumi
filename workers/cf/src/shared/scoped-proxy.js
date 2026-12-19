/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 08:50:00
 *
 * 带路径作用域签名的多 scope 资源代理工厂
 *
 * 路径形如 <prefix><token>/<scope>/<asset>: token 为 signPath 的 HMAC 签名,
 * 供 CSS / 模块脚本以相对路径继承代理前缀; 各 scope 自行配置上游与路径白名单,
 * 具体代理流程 (鉴权 / 缓存 / 类型校验 / 响应改写) 由本工厂统一处理
 */
import { getAcceptCategory, proxyAsset } from './proxy'
import { hmacSign, safeEqual } from './sign'

/**
 * 创建资源代理 handler
 * @param prefix          路由前缀, 需以 / 结尾
 * @param signPath        参与 HMAC 签名的路径
 * @param signLength      签名截取长度
 * @param secretName      环境变量中的机密键名
 * @param cacheNamespace  独立 Cache API 命名空间
 * @param scopes          scope 配置表: { origin, isAllowedPath }
 * @param isAllowedType   响应 Content-Type 校验 (type, assetPath) => boolean
 * @param getTransformBody 可选, 返回文本改写函数 ({ assetPath, assetBase, scope }) => fn?
 */
export function createScopedProxy({
  prefix,
  signPath,
  signLength = 16,
  secretName,
  cacheNamespace,
  scopes,
  isAllowedType,
  getTransformBody
}) {
  return async function handleScopedProxy(request, url, env, ctx) {
    const secret = env[secretName]
    if (!secret) {
      return new Response('Forbidden', { status: 403 })
    }

    const rest = url.pathname.slice(prefix.length)
    const slash = rest.indexOf('/')
    const token = slash === -1 ? rest : rest.slice(0, slash)
    const scopedRest = slash === -1 ? '' : rest.slice(slash + 1)
    if (!token) {
      return new Response('Forbidden', { status: 403 })
    }

    const expected = await hmacSign(secret, signPath, signLength)
    if (!safeEqual(token, expected)) {
      return new Response('Forbidden', { status: 403 })
    }

    const scopeSlash = scopedRest.indexOf('/')
    const scopeName = scopeSlash === -1 ? scopedRest : scopedRest.slice(0, scopeSlash)
    const assetPath = scopeSlash === -1 ? '' : `/${scopedRest.slice(scopeSlash + 1)}`
    if (
      !assetPath ||
      assetPath.includes('%') ||
      assetPath.includes('..') ||
      assetPath.includes('//')
    ) {
      return new Response('Not Found', { status: 404 })
    }
    const scope = Object.prototype.hasOwnProperty.call(scopes, scopeName) ? scopes[scopeName] : null
    if (!scope || !scope.isAllowedPath(assetPath)) {
      return new Response('Not Found', { status: 404 })
    }

    const searchStr = url.search ? url.search.slice(1) : ''
    const upstreamUrl = `${scope.origin}${assetPath}${searchStr ? `?${searchStr}` : ''}`
    const acceptCategory = getAcceptCategory(request)
    const cacheKey = new Request(
      `${url.origin}/${cacheNamespace}/${acceptCategory}/${url.pathname}${
        searchStr ? `?${searchStr}` : ''
      }`,
      { method: 'GET' }
    )

    const assetBase = `${url.origin}${prefix}${token}`
    const transformBody = getTransformBody
      ? getTransformBody({ assetPath, assetBase, scope: scopeName })
      : undefined

    return proxyAsset(request, ctx, {
      upstreamUrl,
      cacheKey,
      acceptDefault: '*/*',
      isAllowedType: type => isAllowedType(type, assetPath),
      transformBody
    })
  }
}
