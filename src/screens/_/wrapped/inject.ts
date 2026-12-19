/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 22:05:00
 *
 * wrapped 通用 HTML 处理与注入脚本
 */
import { DEV } from '@src/config'
import { getInjectedScript } from './injected'
import { getWrappedImageUrl, getWrappedProxyContext } from './utils'
import { WRAPPED_PROXY_PREFIX } from './ds'

import type { WrappedProxyContext, WrappedTransformOptions } from './types'

type InjectedScriptOptions = {
  /** 是否注入 rAF 暂停控制 */
  pause?: boolean
}

/** 图片地址正则 (与 parseImageUrl 域名及路径白名单保持一致) */
const WRAPPED_IMAGE_RE =
  /(?:https?:)?\/\/(?:lain\.(?:bgm\.tv|bangumi\.tv)\/(?:r\/[A-Za-z0-9]+\/)?pic\/[^\s"'<>)\\&,]+|(?:bgm\.tv|www\.bgm\.tv|bangumi\.tv|chii\.in)\/img\/[^\s"'<>)\\&,]+)/gi

/** HTML 标签正则 */
const HTML_TAG_RE = /<([A-Za-z][A-Za-z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g

/** 懒加载占位图 */
const LAZY_IMAGE_PLACEHOLDER =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

/** 单个 HTML 属性解析结果 */
type ParsedHtmlAttr = {
  name: string
  start: number
  end: number
  value: string
}

/** 解析标签属性 (保留原 attr 字符串偏移, 仅在引号外切分属性名) */
function parseHtmlAttrs(attrs: string): ParsedHtmlAttr[] {
  const result: ParsedHtmlAttr[] = []
  const len = attrs.length
  let index = 0

  while (index < len) {
    while (index < len && /[\s/]/.test(attrs[index])) index += 1
    if (index >= len) break

    const start = index
    while (index < len && !/[\s=/>]/.test(attrs[index])) index += 1
    if (index === start) {
      index += 1
      continue
    }

    const name = attrs.slice(start, index)
    const nameEnd = index
    let cursor = index
    while (cursor < len && /\s/.test(attrs[cursor])) cursor += 1

    let value = ''
    let end = nameEnd
    if (attrs[cursor] === '=') {
      cursor += 1
      while (cursor < len && /\s/.test(attrs[cursor])) cursor += 1

      if (attrs[cursor] === '"' || attrs[cursor] === "'") {
        const quote = attrs[cursor]
        cursor += 1
        const valueStart = cursor
        while (cursor < len && attrs[cursor] !== quote) cursor += 1
        value = attrs.slice(valueStart, cursor)
        if (cursor < len) cursor += 1
      } else {
        const valueStart = cursor
        while (cursor < len && !/[\s>]/.test(attrs[cursor])) cursor += 1
        value = attrs.slice(valueStart, cursor)
      }
      end = cursor
    }

    result.push({ name, start, end, value })
    index = end
  }

  return result
}

/** HTML 块 (script / style / 注释) 正则 */
const HTML_BLOCK_RE = /<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>|<!--[\s\S]*?-->/gi

/** 按块切分 HTML, 块外与块内分别映射 */
export function mapHtmlBlocks(
  html: string,
  mapChunk: (chunk: string) => string,
  mapBlock?: (match: RegExpExecArray) => string
) {
  let result = ''
  let lastIndex = 0
  let match: RegExpExecArray | null
  HTML_BLOCK_RE.lastIndex = 0

  while ((match = HTML_BLOCK_RE.exec(html))) {
    result += mapChunk(html.slice(lastIndex, match.index))
    result += mapBlock ? mapBlock(match) : match[0]
    lastIndex = match.index + match[0].length
  }

  result += mapChunk(html.slice(lastIndex))
  return result
}

/** 重写图片标签中的图片地址 */
function rewriteImageTags(html: string, context: WrappedProxyContext) {
  return html.replace(HTML_TAG_RE, (tag: string, tagName: string, attrs: string) => {
    if (!/^(?:img|source|video|audio|track)$/i.test(tagName)) return tag

    const nextAttrs = attrs.replace(WRAPPED_IMAGE_RE, url => getWrappedImageUrl(url, context))
    return nextAttrs === attrs ? tag : `<${tagName}${nextAttrs}>`
  })
}

/** 转义懒加载 data 属性中的 URL (保持已有 HTML 实体不变) */
export function escapeLazyAttr(value: string) {
  return value.replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** 将静态 img 的 src 换成透明占位并暂存到 data-wrapped-lazy */
export function lazyLoadImageTags(html: string) {
  const transformChunk = (chunk: string) =>
    chunk.replace(HTML_TAG_RE, (tag: string, tagName: string, attrs: string) => {
      if (!/^img$/i.test(tagName)) return tag

      const parsed = parseHtmlAttrs(attrs)
      if (parsed.some(attr => attr.name.toLowerCase() === 'data-wrapped-lazy')) return tag

      const srcAttr = parsed.find(attr => attr.name.toLowerCase() === 'src')
      if (!srcAttr) return tag
      const src = srcAttr.value
      if (!src || /^(?:data:|blob:|javascript:|#)/i.test(src)) return tag

      const replacements: { start: number; end: number; text: string }[] = [
        {
          start: srcAttr.start,
          end: srcAttr.end,
          text: `src="${LAZY_IMAGE_PLACEHOLDER}" data-wrapped-lazy="${escapeLazyAttr(src)}"`
        }
      ]

      const srcsetAttr = parsed.find(attr => attr.name.toLowerCase() === 'srcset')
      if (srcsetAttr && srcsetAttr.value && !/^data:/i.test(srcsetAttr.value)) {
        replacements.push({
          start: srcsetAttr.start,
          end: srcsetAttr.end,
          text: `data-wrapped-lazy-srcset="${escapeLazyAttr(srcsetAttr.value)}"`
        })
      }

      let lazyAttrs = attrs
      replacements
        .sort((a, b) => b.start - a.start)
        .forEach(replacement => {
          lazyAttrs =
            lazyAttrs.slice(0, replacement.start) +
            replacement.text +
            lazyAttrs.slice(replacement.end)
        })
      return `<${tagName}${lazyAttrs}>`
    })

  return mapHtmlBlocks(html, transformChunk)
}

/** 重写 CSS url() 中的图片地址 */
function rewriteCssUrls(css: string, context: WrappedProxyContext) {
  return css.replace(
    /url\(\s*(["']?)([^)'"]+)\1\s*\)/gi,
    (match: string, quote: string, url: string) => {
      const next = getWrappedImageUrl(url, context)
      return next === url ? match : `url(${quote}${next}${quote})`
    }
  )
}

/** 重写图片标签、JSON 数据与样式中的图片地址, 不触碰普通脚本、注释与文本 */
function rewriteWrappedImages(html: string, context: WrappedProxyContext) {
  return mapHtmlBlocks(
    html,
    chunk => rewriteImageTags(chunk, context),
    match => {
      const raw = match[0]
      if (raw.indexOf('<!--') === 0) return raw
      if (match[1].toLowerCase() === 'script') {
        const attrs = match[2]
        const body = match[3]
        if (/\btype\s*=\s*["']?application\/json["']?/i.test(attrs)) {
          const nextBody = body.replace(WRAPPED_IMAGE_RE, url => getWrappedImageUrl(url, context))
          return nextBody === body ? raw : `<script${attrs}>${nextBody}</script>`
        }
        return raw
      }
      const attrs = match[2]
      const body = match[3]
      const nextBody = rewriteCssUrls(body, context)
      return nextBody === body ? raw : `<style${attrs}>${nextBody}</style>`
    }
  )
}

/** 生成 wrapped 注入脚本 */
export function getWrappedInjectedJavaScript(
  context?: WrappedProxyContext,
  options: InjectedScriptOptions = {}
) {
  const proxy = context === undefined ? getWrappedProxyContext() : context

  return getInjectedScript({
    enabled: !!proxy,
    monitor: DEV,
    proxyBase: proxy?.base || '',
    pause: !!options.pause
  })
}

/** 移除页面中的 Google Analytics / gtag 统计脚本 */
export function stripGoogleAnalytics(html: string) {
  return html.replace(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
    (match: string, attrs: string, body: string) =>
      /googletagmanager\.com|google-analytics\.com/i.test(`${attrs}${body}`) ? '' : match
  )
}

/** 隐藏 bgm 页面头部导航与底部工具栏 */
export function hideWrappedChrome(html: string) {
  const style =
    '<style id="wrapped-hide-chrome">#headerNeue2,#navNeue2,#dock{display:none!important}</style>'
  if (/<\/head>/i.test(html)) return html.replace(/<\/head>/i, () => `${style}</head>`)
  return `${style}${html}`
}

/** 在 HTML 末尾追加注入脚本 */
export function appendWrappedScript(html: string, script: string) {
  const tag = `<script>${script}</script>`
  if (/<\/body>/i.test(html)) return html.replace(/<\/body>/i, () => `${tag}</body>`)
  return `${html}${tag}`
}

/** 处理 wrapped HTML */
export function transformWrappedHTML(rawHtml: string, options: WrappedTransformOptions = {}) {
  const context = getWrappedProxyContext()
  let html = stripGoogleAnalytics(rawHtml)
  html = hideWrappedChrome(html)
  html = context ? rewriteWrappedImages(html, context) : html
  html = lazyLoadImageTags(html)
  if (context) {
    html = html.replace(/<img\b[^>]*>/gi, tag =>
      tag.includes(`${context.base}${WRAPPED_PROXY_PREFIX}/`)
        ? tag.replace(/\sdata-fallback="[^"]*"/i, '')
        : tag
    )
  }
  return appendWrappedScript(
    html,
    getWrappedInjectedJavaScript(context, { pause: !!options.pause })
  )
}
