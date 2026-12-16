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

type FormField = {
  name?: string
  type?: string
  value?: string
  checked?: boolean
  multiple?: boolean
  options?: ArrayLike<{ selected?: boolean; value?: string }>
  files?: ArrayLike<unknown>
}

type FormElementLike = {
  tagName?: string
  getAttribute?: (name: string) => string | null
  elements?: ArrayLike<FormField>
}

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

/** 读取表单字段 (保留多选与重复字段) */
function readFormData(form: FormElementLike) {
  const data: Record<string, string | number | boolean | string[]> = {}
  const elements = form.elements
  if (!elements) return data

  const add = (name: string, value: string) => {
    if (Object.prototype.hasOwnProperty.call(data, name)) {
      const prev = data[name]
      data[name] = Array.isArray(prev) ? [...prev, value] : [String(prev), value]
    } else {
      data[name] = value
    }
  }

  for (let i = 0; i < elements.length; i++) {
    const field = elements[i]
    const name = field?.name
    if (!field || !name) continue

    const type = String(field.type || '').toLowerCase()
    if (type === 'file') continue

    if (type === 'checkbox' || type === 'radio') {
      if (field.checked) add(name, String(field.value ?? ''))
      continue
    }

    if (type === 'select-multiple' || field.multiple) {
      const options = field.options
      if (options) {
        for (let j = 0; j < options.length; j++) {
          if (options[j]?.selected) add(name, String(options[j].value ?? ''))
        }
      }
      continue
    }

    add(name, String(field.value ?? ''))
  }

  return data
}

/** 是否有已选择的文件 */
function hasSelectedFile(form: FormElementLike) {
  const elements = form.elements
  if (!elements) return false

  for (let i = 0; i < elements.length; i++) {
    const field = elements[i]
    if (String(field?.type || '').toLowerCase() === 'file' && field.files?.length) return true
  }
  return false
}

/** 追加查询参数 */
function appendData(url: URL, data: Record<string, string | number | boolean | string[]>) {
  Object.entries(data).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach(item => url.searchParams.append(key, String(item)))
    } else {
      url.searchParams.append(key, String(value))
    }
  })
}

function WebView({ source, onLoad, onError, onShouldStartLoadWithRequest, onSubmit }: Props) {
  const shouldStartRef = useRef(onShouldStartLoadWithRequest)
  shouldStartRef.current = onShouldStartLoadWithRequest
  const submitRef = useRef(onSubmit)
  submitRef.current = onSubmit
  const baseUrlRef = useRef(source.baseUrl)
  baseUrlRef.current = source.baseUrl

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

      const handleSubmit = (event: DOMEvent) => {
        const form = event.target as FormElementLike | null
        if (!form || form.tagName !== 'FORM') return

        const method = String(form.getAttribute?.('method') || 'get').toLowerCase()
        if (method !== 'get' && method !== 'post') return
        if (hasSelectedFile(form)) return

        const action = form.getAttribute?.('action') || baseUrlRef.current
        let targetUrl: URL
        try {
          targetUrl = new URL(action, baseUrlRef.current)
        } catch {
          return
        }

        const baseHost = new URL(baseUrlRef.current).hostname.toLowerCase()
        if (targetUrl.hostname.toLowerCase() !== baseHost) return

        event.preventDefault()
        if (method === 'get') {
          appendData(targetUrl, readFormData(form))
          try {
            shouldStartRef.current?.({
              url: targetUrl.href
            } as Parameters<NonNullable<Props['onShouldStartLoadWithRequest']>>[0])
          } catch {}
        } else {
          submitRef.current?.(targetUrl.href, 'POST', readFormData(form))
        }
      }

      parent.addEventListener('click', handleClick)
      parent.addEventListener('submit', handleSubmit)
      removeListener = () => {
        parent.removeEventListener('click', handleClick)
        parent.removeEventListener('submit', handleSubmit)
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
