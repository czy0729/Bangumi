/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 22:05:00
 *
 * 2025 年鉴 HTML 处理 (接管静态资源, 图片统一走 wrapped 图片代理并懒加载)
 */
import {
  appendWrappedScript,
  escapeLazyAttr,
  getWrappedInjectedJavaScript,
  hideWrappedChrome,
  lazyLoadImageTags,
  mapHtmlBlocks,
  stripGoogleAnalytics
} from '../inject'
import {
  getWrappedImageUrl,
  getWrappedProxyContext,
  getWrappedProxySign,
  stripWrappedBgmHost
} from '../utils'
import { AWARD_2025_PROXY_PREFIX } from './ds'

import type { WrappedProxyContext, WrappedTransformOptions } from '../types'

/** lain 图片地址 */
const LAIN_IMAGE_RE =
  /(?:https?:)?\/\/lain\.(?:bgm\.tv|bangumi\.tv)(?:\/r\/[A-Za-z0-9]+)?\/pic\/[^\s"'<>)]+/gi

/** 内联 JSON 中转义的 lain 图片地址 */
const ESCAPED_LAIN_IMAGE_RE =
  /\\\/\\\/lain\.(?:bgm\.tv|bangumi\.tv)((?:\\\/[A-Za-z0-9._~/?=&;:@%+-]+)+)/gi

/** bgm.tv 完整图片与模型资源地址 */
const BGM_IMAGE_URL_RE =
  /(?:https?:)?\/\/(?:bgm\.tv|www\.bgm\.tv|bangumi\.tv|chii\.in)\/img\/[A-Za-z0-9._~/-]+\.(?:gif|png|jpe?g|webp|svg|ico|obj|glb)(?:\?[^\s"'<>)]*)?/gi

/** HTML 属性与内联样式中的根相对图片与模型资源地址 */
const ROOT_IMAGE_RE =
  /(["'(])(\/img\/[A-Za-z0-9._~/-]+\.(?:gif|png|jpe?g|webp|svg|ico|obj|glb)(?:\?[^\s"'<>)]*)?)/gi

/** 内联 JSON 中转义的根相对图片地址 */
const ESCAPED_ROOT_IMAGE_RE = /\\\/img\\\/((?:[^"'\\\s]|\\\/)+)/gi

/** HTML 属性、内联样式与模块脚本中的根相对资源地址 (CSS / JS / min) */
const ROOT_ASSET_RE = /(["'(])\/(js|css|min)\//gi

/** 内联 JSON 中转义的根相对资源地址 (CSS / JS / min) */
const ESCAPED_ROOT_ASSET_RE = /\\\/(js|css|min)\\\/((?:[^"'\\\s]|\\\/)+)/gi

/** bgm.tv 完整资源地址 (CSS / JS / min) */
const BGM_ASSET_URL_RE =
  /(?:https?:)?\/\/(?:bgm\.tv|www\.bgm\.tv|bangumi\.tv|chii\.in)\/(js|css|min)\//gi

/** HTML img 标签 */
const IMG_TAG_RE = /<img\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi

/** 构建 2025 年鉴资源代理前缀 (含路径签名) */
export function getAward2025ProxyBaseUrl(context: WrappedProxyContext = getWrappedProxyContext()) {
  if (!context) return ''

  const sign = getWrappedProxySign(AWARD_2025_PROXY_PREFIX, context.secret)
  return `${context.base.replace(/\/$/, '')}${AWARD_2025_PROXY_PREFIX}/${sign}`
}

/** 改写图片地址为通用 wrapped 图片代理地址 */
function rewriteAward2025ImageUrl(url: string, context: WrappedProxyContext, assetBase: string) {
  const normalized = url.replace(/\/r\/400\/pic\//i, '/r/200/pic/')
  const proxied = getWrappedImageUrl(normalized, context)
  if (proxied !== normalized) return proxied

  // ico / obj / glb 不在通用 wrapped 白名单内, 继续走年鉴自身代理
  const path = stripWrappedBgmHost(normalized)
  if (path !== normalized && /^\/img\/[^?#]+\.(?:ico|obj|glb)(?:[?#]|$)/i.test(path)) {
    return `${assetBase}/bgm${path.startsWith('/') ? path : `/${path}`}`
  }

  return url
}

/** 改写 2025 年鉴 HTML 中的资源地址 */
export function rewriteAward2025Html(
  rawHtml: string,
  proxyBase: string,
  context: WrappedProxyContext = getWrappedProxyContext()
) {
  if (!rawHtml || !proxyBase || !context) return rawHtml

  const base = proxyBase.replace(/\/$/, '')

  return rawHtml
    .replace(BGM_ASSET_URL_RE, `${base}/bgm/$1/`)
    .replace(ESCAPED_LAIN_IMAGE_RE, (_match: string, path: string) => {
      const url = `https://lain.bgm.tv${path.replace(/\\\//g, '/')}`
      return rewriteAward2025ImageUrl(url, context, base)
    })
    .replace(ESCAPED_ROOT_IMAGE_RE, (_match: string, path: string) => {
      const url = `https://bgm.tv/img/${path.replace(/\\\//g, '/')}`
      return rewriteAward2025ImageUrl(url, context, base)
    })
    .replace(LAIN_IMAGE_RE, (url: string) => rewriteAward2025ImageUrl(url, context, base))
    .replace(BGM_IMAGE_URL_RE, (url: string) => rewriteAward2025ImageUrl(url, context, base))
    .replace(
      ROOT_IMAGE_RE,
      (_match: string, prefix: string, path: string) =>
        `${prefix}${rewriteAward2025ImageUrl(`https://bgm.tv${path}`, context, base)}`
    )
    .replace(ROOT_ASSET_RE, (_match, prefix, dir) => `${prefix}${base}/bgm/${dir}/`)
    .replace(
      ESCAPED_ROOT_ASSET_RE,
      (_match: string, dir: string, path: string) =>
        `${base}/bgm/${dir}/${path.replace(/\\\//g, '/')}`
    )
}

/** 为页面自带的 data-src 懒加载图片补上或覆盖 wrapped 懒加载标记 */
function markDataSrcLazyImages(html: string) {
  const transformChunk = (chunk: string) =>
    chunk.replace(IMG_TAG_RE, tag => {
      const match = tag.match(/\bdata-src\s*=\s*(["'])([^"']+)\1/i)
      if (!match) return tag

      const src = match[2]
      if (!src || /^(?:data:|blob:|javascript:|#)/i.test(src)) return tag

      if (/\bdata-wrapped-lazy\s*=/i.test(tag)) {
        return tag.replace(
          /\bdata-wrapped-lazy\s*=\s*(?:"[^"]*"|'[^']*')/i,
          `data-wrapped-lazy="${escapeLazyAttr(src)}"`
        )
      }

      return tag.replace(
        /^<img\b/i,
        prefix => `${prefix} data-wrapped-lazy="${escapeLazyAttr(src)}"`
      )
    })

  return mapHtmlBlocks(html, transformChunk)
}

/** 处理 2025 年鉴 HTML */
export function transformAward2025HTML(rawHtml: string, options: WrappedTransformOptions = {}) {
  const context = getWrappedProxyContext()
  const proxyBase = getAward2025ProxyBaseUrl(context)
  let html = rewriteAward2025Html(rawHtml, proxyBase, context)
  html = stripGoogleAnalytics(html)
  html = hideWrappedChrome(html)
  html = lazyLoadImageTags(html)
  html = markDataSrcLazyImages(html)
  return appendWrappedScript(
    html,
    getWrappedInjectedJavaScript(context, { pause: !!options.pause })
  )
}
