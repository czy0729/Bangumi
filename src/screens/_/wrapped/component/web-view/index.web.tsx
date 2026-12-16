/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * wrapped Web 端承载
 */
import { useEffect, useMemo, useRef } from 'react'
import { ScrollView } from '@components'
import { useMount } from '@utils/hooks'

import type { Props } from './types'

const cls = 'screen-award-wrapped-web-view'
const HREF_RE = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>`]+))/i
const HREF_ATTR_RE = /\bhref\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>`]+)/i
const CLASS_ATTR_RE = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>`]+))/i

/** 转义 HTML 属性值 */
function escapeAttr(value: string) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/** 处理 Web 端展示用 HTML */
function prepareHtml(html: string, baseUrl: string) {
  let result = html.replace(
    /<(script)\b[^<]*(?:(?!<\/(script)>)<[^<]*)*<\/(script)>/gi,
    ''
  )
  result = result.replace(/<a\b([^>]*)>/gi, (tag: string, attrs: string) => {
    const hrefMatch = attrs.match(HREF_RE)
    if (!hrefMatch) return tag

    const raw = hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? ''
    if (!raw || raw.charAt(0) === '#' || /^javascript:/i.test(raw)) return tag

    let resolved: string
    try {
      resolved = new URL(raw, baseUrl).href
    } catch {
      return tag
    }

    let nextAttrs = attrs.replace(HREF_ATTR_RE, `href="${escapeAttr(resolved)}"`).trim()
    const classMatch = nextAttrs.match(CLASS_ATTR_RE)
    if (classMatch) {
      const value = classMatch[1] ?? classMatch[2] ?? classMatch[3] ?? ''
      nextAttrs = nextAttrs.replace(
        CLASS_ATTR_RE,
        () => `class="${escapeAttr(`${value} ${cls}__link`.trim())}"`
      )
    } else {
      nextAttrs = `${nextAttrs} class="${cls}__link"`
    }

    return `<a ${nextAttrs}>`
  })

  const base = `<base href="${escapeAttr(baseUrl)}">`
  return result.includes('<head>')
    ? result.replace('<head>', `<head>${base}`)
    : `${base}${result}`
}

function WebView({ source, onLoad, onError, onShouldStartLoadWithRequest }: Props) {
  const shouldStartRef = useRef(onShouldStartLoadWithRequest)
  shouldStartRef.current = onShouldStartLoadWithRequest

  const html = useMemo(() => {
    try {
      return prepareHtml(source.html, source.baseUrl)
    } catch {
      return ''
    }
  }, [source.html, source.baseUrl])

  useEffect(() => {
    if (!html) {
      onError()
      return
    }

    onLoad()
  }, [html, onLoad, onError])

  useMount(() => {
    let removeListener = () => {}
    const timer = setTimeout(() => {
      const parent = window.document.querySelector(`.${cls}`) as DOMNode | null
      if (!parent) return

      const handleClick = (event: DOMEvent) => {
        const target = event.target
        const anchor = target?.closest?.(`a.${cls}__link`)
        if (!anchor) return

        const href = anchor.getAttribute?.('href')
        if (!href) return

        let allow = true
        try {
          const result = shouldStartRef.current?.({
            url: href
          } as Parameters<NonNullable<Props['onShouldStartLoadWithRequest']>>[0])
          if (result === false) allow = false
        } catch {
          allow = false
        }

        if (!allow) {
          event.preventDefault()
          return
        }

        // 同一页等允许加载的 http 链接不在浏览器整页跳离应用
        if (/^https?:\/\//i.test(href)) event.preventDefault()
      }

      parent.addEventListener('click', handleClick)
      removeListener = () => {
        parent.removeEventListener('click', handleClick)
      }
    }, 400)

    return () => {
      clearTimeout(timer)
      removeListener()
    }
  })

  if (!html) return null

  return (
    <ScrollView>
      <div className={cls} dangerouslySetInnerHTML={{ __html: html }} />
    </ScrollView>
  )
}

export default WebView
