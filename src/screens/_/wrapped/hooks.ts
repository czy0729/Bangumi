/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * wrapped 页面逻辑 (按年度配置接入)
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { systemStore } from '@stores'
import { appNavigate, cheerio, ensureRecordLimit, feedback, fixedBgmUrl, info, open } from '@utils'
import { fetchHTML, t } from '@utils/fetch'
import { getWrappedInjectedJavaScript, transformWrappedHTML } from './inject'
import {
  getWrappedImageUrl,
  getWrappedProxyContext,
  getWrappedProxyKey,
  getWrappedYear,
  normalizeWrappedUrl
} from './utils'
import { DEFAULT_PAGE_BACKGROUND, DEFAULT_STATUS_BAR_STYLE, EVENT, HTML_CACHE_LIMIT } from './ds'

import type { WebView, WebViewMessageEvent } from 'react-native-webview'
import type { NavigationProps } from '@types'
import type { MessageData, Params, WrappedEdition } from './types'

const HTML_CACHE: Record<string, string> = {}

type RequestState = {
  method: 'GET' | 'POST'
  data?: Record<string, string | number | boolean | string[]>
}

/** 校验注入脚本回传的颜色格式, 仅允许 rgb(r, g, b) */
function isValidThemeColor(color: unknown): color is string {
  if (typeof color !== 'string') return false

  const match = color.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i)
  if (!match) return false

  return match.slice(1, 4).every(value => Number(value) <= 255)
}

/** wrapped 页面逻辑 */
export function useWrappedPage({
  navigation,
  route,
  edition
}: Pick<NavigationProps<Params>, 'navigation' | 'route'> & { edition: WrappedEdition }) {
  const { year: fallbackYear, isUri } = edition
  const [loading, setLoading] = useState(true)
  const [html, setHtml] = useState('')
  const [htmlBaseUrl, setHtmlBaseUrl] = useState(route?.params?.uri || '')
  const [uri, setUri] = useState(route?.params?.uri || '')
  const [requestSeq, setRequestSeq] = useState(0)
  const [statusBarStyle, setStatusBarStyle] = useState<'dark-content' | 'light-content'>(
    DEFAULT_STATUS_BAR_STYLE
  )
  const [pageBackgroundColor, setPageBackgroundColor] = useState(DEFAULT_PAGE_BACKGROUND)

  const webViewRef = useRef<WebView<{}>>(null)
  const requestRef = useRef<RequestState>({ method: 'GET' })
  const requestIdRef = useRef(0)
  const aliveRef = useRef(true)
  const activeMethodRef = useRef<'GET' | 'POST'>('GET')
  const triggerKeyRef = useRef('')
  const nativeFormRef = useRef('')
  const nativeFallbackRef = useRef(false)

  useEffect(() => {
    aliveRef.current = true
    return () => {
      aliveRef.current = false
    }
  }, [])

  const year = getWrappedYear(uri, fallbackYear)
  const cacheKey = `${normalizeWrappedUrl(uri)}|${getWrappedProxyKey(getWrappedProxyContext())}`
  const source = useMemo(
    () => ({
      html,
      baseUrl: htmlBaseUrl
    }),
    [html, htmlBaseUrl]
  )

  const handleLoad = useCallback(() => {
    setLoading(false)
    if (nativeFallbackRef.current) {
      nativeFallbackRef.current = false
      webViewRef.current?.injectJavaScript(`${getWrappedInjectedJavaScript()};true;`)
    }
  }, [])

  const handleError = useCallback(() => {
    if (!aliveRef.current) return

    navigation.goBack()
    info('网络似乎出了点问题，请重试')

    t(EVENT.error, { uri })
  }, [navigation, uri])

  const handleOpen = useCallback(() => {
    open(uri)

    t(EVENT.browser, { uri })
  }, [uri])

  const handleDirect = useCallback(
    (data: MessageData) => {
      const href = data?.href
      if (!href) return

      if (!/^https?:\/\//i.test(href)) {
        if (/^(?:mailto:|tel:)/i.test(href)) open(href)
        return
      }

      const { innerHTML, nextInnerHTML } = data
      const params: Record<string, string> = {}

      if (href.includes('/subject/')) {
        if (innerHTML && !systemStore.isHostProxy) {
          params._image = fixedBgmUrl(cheerio(innerHTML)('img').attr('src') || '')
        }

        if (nextInnerHTML) {
          const $ = cheerio(nextInnerHTML)
          params._jp = $('.rate-title').text().trim() || $('.title').text().trim()
          params._cn = $('.rate-subtitle').text().trim() || $('.subtitle').text().trim()
        }
      }

      const event = {
        id: EVENT.id,
        data: { year }
      } as const

      feedback(true)
      appNavigate(href, navigation, params, event)
    },
    [navigation, year]
  )

  const handleNavigate = useCallback(
    (url?: string) => {
      if (!url || !isUri(url)) return
      if (normalizeWrappedUrl(url) === normalizeWrappedUrl(uri)) return

      requestRef.current = { method: 'GET' }
      requestIdRef.current += 1
      setLoading(true)
      setUri(url)
    },
    [uri, isUri]
  )

  const handleSubmit = useCallback(
    (data: MessageData) => {
      const url = data?.url
      if (!url || !isUri(url)) return

      const method = String(data?.method || '').toUpperCase() === 'POST' ? 'POST' : 'GET'
      if (method === 'GET') {
        handleNavigate(url)
        return
      }

      requestRef.current = {
        method: 'POST',
        data: data?.data || {}
      }
      requestIdRef.current += 1
      setLoading(true)
      setUri(url)
      setRequestSeq(seq => seq + 1)
    },
    [handleNavigate, isUri]
  )

  const handleImage = useCallback((src?: string) => {
    if (!src) return

    const resolved = getWrappedImageUrl(src)
    webViewRef.current?.injectJavaScript(
      `window.__wrappedSetImage && window.__wrappedSetImage(${JSON.stringify(
        src
      )}, ${JSON.stringify(resolved)});true;`
    )
  }, [])

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const { type, data } = JSON.parse(event.nativeEvent.data) as {
          type?: string
          data?: MessageData
        }

        if (type === 'onclick') {
          handleDirect(data || {})
        } else if (type === 'navigate') {
          handleNavigate(typeof data?.url === 'string' ? data.url : '')
        } else if (type === 'submit') {
          handleSubmit(data || {})
        } else if (type === 'image') {
          handleImage(typeof data?.src === 'string' ? data.src : '')
        } else if (type === 'theme') {
          setStatusBarStyle(data?.dark === true ? 'light-content' : 'dark-content')
          if (isValidThemeColor(data?.color)) setPageBackgroundColor(data.color)
        } else if (type === 'nativeForm') {
          const url = typeof data?.url === 'string' ? data.url : ''
          if (url) nativeFormRef.current = normalizeWrappedUrl(url)
        }
      } catch {
        // 忽略非注入脚本的消息与解析失败
        return
      }
    },
    [handleDirect, handleImage, handleNavigate, handleSubmit]
  )

  const handleShouldStartLoad = useCallback(
    (request: { url: string; method?: string; navigationType?: string }) => {
      const url = request?.url || ''
      if (!/^https?:\/\//i.test(url)) return true

      // 注入脚本未接管的表单 (文件上传/其它 method): 交给原生 WebView 提交
      // iOS 通过 navigationType, 双端均可通过注入脚本提前上报 nativeForm
      const nativeFormUrl = nativeFormRef.current
      const isFormSubmit =
        request?.navigationType === 'formsubmit' ||
        request?.navigationType === 'formresubmit' ||
        (!!nativeFormUrl && normalizeWrappedUrl(url) === nativeFormUrl) ||
        (!!request?.method && request.method.toUpperCase() !== 'GET')
      if (isFormSubmit) {
        nativeFormRef.current = ''
        nativeFallbackRef.current = true
        return true
      }

      if (normalizeWrappedUrl(url) === normalizeWrappedUrl(uri)) return true

      if (isUri(url)) {
        handleNavigate(url)
        return false
      }

      handleDirect({ href: url })
      return false
    },
    [uri, isUri, handleDirect, handleNavigate]
  )

  const handleFetch = useCallback(
    async (targetUri: string, request: RequestState, requestId: number) => {
      try {
        const rawHtml =
          request.method === 'POST'
            ? await fetchHTML({
                url: targetUri,
                method: 'POST',
                data: request.data || {},
                autoPrevent: false
              })
            : await fetchHTML({ url: targetUri, autoPrevent: false })
        if (!aliveRef.current || requestIdRef.current !== requestId) return

        const transformed = transformWrappedHTML(rawHtml)
        if (request.method === 'GET') {
          HTML_CACHE[cacheKey] = transformed
          ensureRecordLimit(HTML_CACHE, HTML_CACHE_LIMIT)
        }

        setHtml(transformed)
        setHtmlBaseUrl(targetUri)
      } catch {
        if (!aliveRef.current || requestIdRef.current !== requestId) return
        handleError()
      }
    },
    [cacheKey, handleError]
  )

  useEffect(() => {
    const triggerKey = `${uri}|${requestSeq}`
    const isNewRequest = triggerKeyRef.current !== triggerKey
    triggerKeyRef.current = triggerKey

    const request = requestRef.current
    // 消费本次请求, 后续因代理缓存键变化触发的重跑不会重复提交表单
    requestRef.current = { method: 'GET' }

    // POST 结果展示期间仅因代理缓存键变化重跑时, 不用 GET 覆盖 POST 结果
    if (!isNewRequest && activeMethodRef.current === 'POST') return

    const requestId = requestIdRef.current + 1
    requestIdRef.current = requestId
    activeMethodRef.current = request.method

    if (request.method === 'GET') {
      const cache = HTML_CACHE[cacheKey]
      if (cache) {
        setHtml(cache)
        setHtmlBaseUrl(uri)
        handleLoad()
        return
      }
    }

    handleFetch(uri, request, requestId)

    const timer = setTimeout(() => {
      handleLoad()
    }, 3000)

    return () => clearTimeout(timer)
  }, [uri, requestSeq, cacheKey, handleFetch, handleLoad])

  return {
    /** 是否显示加载中 */
    loading,

    /** 当前年份 */
    year,

    /** 处理后的 html */
    html,

    /** webview 源 */
    source,

    /** webview 节点引用 */
    webViewRef,

    /** 状态栏样式 */
    statusBarStyle,

    /** 状态栏背景色 */
    pageBackgroundColor,

    /** 使用浏览器打开 */
    handleOpen,

    /** 加载完成 */
    handleLoad,

    /** 加载失败 */
    handleError,

    /** webview 消息 */
    handleMessage,

    /** 表单提交 */
    handleSubmit,

    /** webview 导航拦截 */
    handleShouldStartLoad
  }
}
