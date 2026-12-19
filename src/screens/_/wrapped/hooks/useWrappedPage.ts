/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 20:42:00
 *
 * wrapped 页面逻辑 (按年度配置接入)
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { systemStore } from '@stores'
import {
  appNavigate,
  canAppNavigate,
  cheerio,
  ensureRecordLimit,
  feedback,
  fixedBgmUrl,
  info,
  open
} from '@utils'
import { reportRequests } from '@utils/dev/render-trace/requests'
import { fetchHTML, t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { SAVE_SUCCESS_TIP, saveBase64Image } from '@screens/web-view/share/utils'
import { DEFAULT_PAGE_BACKGROUND, DEFAULT_STATUS_BAR_INTENT, EVENT, HTML_CACHE_LIMIT } from '../ds'
import { transformWrappedHTML } from '../inject'
import {
  getWrappedImageUrl,
  getWrappedProxyContext,
  getWrappedProxyKey,
  getWrappedYear,
  normalizeWrappedUrl
} from '../utils'
import { useWrappedPause } from './useWrappedPause'

import type { WebView, WebViewMessageEvent } from 'react-native-webview'
import type { ScreenStatusBarIntent } from '@utils/status-bar'
import type { NavigationProps } from '@types'
import type { MessageData, Params, WrappedEdition } from '../types'

const HTML_CACHE: Record<string, string> = {}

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
  const { year: fallbackYear, isUri, transformHtml = transformWrappedHTML } = edition
  const fixedStatusBarIntent = edition.statusBarIntent
  const lockPageBackground = !!edition.safeAreaBackground
  const pauseOnBlur = !!edition.pauseOnBlur
  const [loading, setLoading] = useState(true)
  const [html, setHtml] = useState('')
  const [htmlBaseUrl, setHtmlBaseUrl] = useState(route?.params?.uri || '')
  const [uri, setUri] = useState(route?.params?.uri || '')
  const [statusBarIntent, setStatusBarIntent] = useState<ScreenStatusBarIntent>(
    fixedStatusBarIntent || DEFAULT_STATUS_BAR_INTENT
  )
  const [pageBackgroundColor, setPageBackgroundColor] = useState(
    edition.safeAreaBackground || DEFAULT_PAGE_BACKGROUND
  )

  const webViewRef = useRef<WebView<{}>>(null)
  const requestIdRef = useRef(0)
  const aliveRef = useRef(true)
  const {
    resume: resumeWebView,
    pauseThenRun,
    handlePausedMessage,
    pauseIfInactive
  } = useWrappedPause({
    enabled: pauseOnBlur,
    navigation,
    webViewRef
  })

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
    pauseIfInactive()
  }, [pauseIfInactive])

  const handleError = useCallback(() => {
    if (!aliveRef.current) return

    navigation.goBack()
    info('网络似乎出了点问题，请重试')

    t(EVENT.error, { uri })
  }, [navigation, uri])

  // 引用恒定, 实时读取最新 uri, 避免 URL 变化时给 Loading 传新的 onOpen
  const handleOpen = useStableFn(() => {
    open(uri)

    t(EVENT.browser, { uri })
  })

  const handleNavigate = useCallback(
    (url?: string) => {
      if (!url || !isUri(url)) return
      if (normalizeWrappedUrl(url) === normalizeWrappedUrl(uri)) return

      requestIdRef.current += 1
      setLoading(true)
      setUri(url)
    },
    [uri, isUri]
  )

  const handleDirect = useCallback(
    (data: MessageData) => {
      const href = data?.href
      if (!href) return

      if (!/^https?:\/\//i.test(href)) {
        if (/^(?:mailto:|tel:)/i.test(href)) open(href)
        return
      }

      // 年鉴同系列页面 (如 2025 年鉴首页与 TBA 获奖页) 留在 wrapped 内切换
      if (isUri(href)) {
        handleNavigate(href)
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

      if (!canAppNavigate(href)) {
        feedback(true)
        appNavigate(href, navigation, params, event)
        return
      }

      pauseThenRun(() => {
        feedback(true)
        const navigated = appNavigate(href, navigation, params, event)
        if (!navigated) resumeWebView()
      })
    },
    [navigation, year, handleNavigate, pauseThenRun, resumeWebView, isUri]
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

  /** 保存页面回传的卡片图片 (iOS 走系统分享面板, Android 写入系统相册) */
  const handleShare = useCallback((data: MessageData) => {
    const dataUrl = data?.dataUrl
    if (typeof dataUrl !== 'string' || !/^data:image\/[\w.+-]+;base64,/i.test(dataUrl)) return

    saveBase64Image(
      dataUrl,
      () => {
        feedback()
        info(SAVE_SUCCESS_TIP)
      },
      message => info(message)
    )
  }, [])

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const { type, data } = JSON.parse(event.nativeEvent.data) as {
          type?: string
          data?: MessageData & { requests?: unknown }
        }

        if (type === 'onclick') {
          handleDirect(data || {})
        } else if (type === 'navigate') {
          handleNavigate(typeof data?.url === 'string' ? data.url : '')
        } else if (type === 'image') {
          handleImage(typeof data?.src === 'string' ? data.src : '')
        } else if (type === 'share') {
          handleShare(data || {})
        } else if (type === 'theme') {
          if (!fixedStatusBarIntent) {
            setStatusBarIntent(data?.dark === true ? 'light' : 'dark')
          }
          if (!lockPageBackground && isValidThemeColor(data?.color)) {
            setPageBackgroundColor(data.color)
          }
        } else if (type === 'requests') {
          reportRequests(data?.requests)
        } else if (type === 'paused') {
          handlePausedMessage(data?.paused)
        }
      } catch {
        // 忽略非注入脚本的消息与解析失败
        return
      }
    },
    [
      fixedStatusBarIntent,
      handleDirect,
      handleImage,
      handleNavigate,
      handlePausedMessage,
      handleShare,
      lockPageBackground
    ]
  )

  const handleShouldStartLoad = useCallback(
    (request: { url: string }) => {
      const url = request?.url || ''
      if (!/^https?:\/\//i.test(url)) return true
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
    async (targetUri: string, requestId: number) => {
      try {
        const rawHtml = await fetchHTML({ url: targetUri, autoPrevent: false })
        if (!aliveRef.current || requestIdRef.current !== requestId) return

        const transformed = transformHtml(rawHtml, { pause: pauseOnBlur })
        HTML_CACHE[cacheKey] = transformed
        ensureRecordLimit(HTML_CACHE, HTML_CACHE_LIMIT)

        setHtml(transformed)
        setHtmlBaseUrl(targetUri)
      } catch {
        if (!aliveRef.current || requestIdRef.current !== requestId) return
        handleError()
      }
    },
    [cacheKey, handleError, pauseOnBlur, transformHtml]
  )

  useEffect(() => {
    const requestId = requestIdRef.current + 1
    requestIdRef.current = requestId

    const cache = HTML_CACHE[cacheKey]
    if (cache) {
      setHtml(cache)
      setHtmlBaseUrl(uri)
      handleLoad()
      return
    }

    handleFetch(uri, requestId)

    const timer = setTimeout(() => {
      handleLoad()
    }, 3000)

    return () => clearTimeout(timer)
  }, [uri, cacheKey, handleFetch, handleLoad])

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

    /** 状态栏语义 */
    statusBarIntent,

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

    /** webview 导航拦截 */
    handleShouldStartLoad
  }
}
