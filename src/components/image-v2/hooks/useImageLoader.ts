/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 单张图片的请求、回退与退避重试
 */
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { logger } from '@utils/dev'
import useStableFn from '@utils/hooks/useStableFn'
import useStableValue from '@utils/hooks/useStableValue'
import useTimerBag from '@utils/hooks/useTimerBag'
import { invalidate } from '@utils/thirdParty/disk-image-cache'
import { IOS } from '@constants'
import { COMPONENT, IMAGE_FADE_DURATION, OSS_MEGMA_PREFIX, RETRY_DISTANCE } from '../../image/ds'
import { createImageLoadStore } from '../../image/load-store'
import { getNextRetryDelay, isRetryExhausted, setError404, setError451 } from '../../image/utils'
import { markShown, shouldFade } from '../engine/fade'
import { probe } from '../probe'
import {
  getFallback,
  hasSessionFailure,
  imageSource,
  initialRequest,
  markSessionFailure,
  refreshUri,
  requestHeaders
} from '../source'

import type { ImageErrorEvent } from 'react-native'
import type { EngineProps, Props } from '../types'

export default function useImageLoader(props: Props, visible: boolean, fadeEnabled: boolean) {
  const [request, setRequest] = useState(() => initialRequest(props))
  const [animFinished, setAnimFinished] = useState(false)
  const { stage, attempt, error } = request
  const uri = stage === 'primary' ? props.src : request.uri
  const enabled = visible && !props.textOnly && !error && !!uri
  const remote = typeof uri === 'string'
  const headers = useStableValue(enabled ? requestHeaders(props, uri) : undefined)
  const source = useStableValue(enabled ? imageSource(uri, headers) : undefined)
  const url =
    remote && source && typeof source === 'object' && 'uri' in source ? source.uri : undefined
  const timers = useTimerBag()
  const batch = useMemo(
    () => ({ request, source, loadStore: createImageLoadStore() }),
    [request, source]
  )
  const { loadStore } = batch
  const fade = useMemo(() => !!url && fadeEnabled && shouldFade(url), [url, fadeEnabled])
  const active = useRef<typeof batch | null>(null)
  const cancelProbe = useRef<() => void>(undefined)
  const retryCount = useRef(0)

  useLayoutEffect(() => {
    active.current = enabled ? batch : null
    return () => {
      active.current = null
      cancelProbe.current?.()
      cancelProbe.current = undefined
      timers.clear()
    }
  }, [enabled, batch, timers])

  const retry = useStableFn(() => {
    retryCount.current += 1
    setRequest(initialRequest(props, attempt + 1))
  })
  const willRetry = remote && !isRetryExhausted(props.retryLimit, retryCount.current)
  useLayoutEffect(() => {
    if (error && willRetry && visible && !props.textOnly) {
      return timers.after(getNextRetryDelay(retryCount.current), retry, 'retry')
    }
  }, [error, retry, timers, willRetry, visible, props.textOnly])

  const commitError = useStableFn((event?: ImageErrorEvent) => {
    loadStore.markLoaded()
    setRequest({ ...request, error: true })
    logger.error(COMPONENT, 'commitError', event?.nativeEvent?.error, props.src)
    props.onError?.(event, { willRetry })
    if (!willRetry) props.onLoadEnd?.()
  })

  const recover = useStableFn((event?: ImageErrorEvent) => {
    if (stage === 'refresh' && typeof props.src === 'string') markSessionFailure(props.src)
    const fallback = stage !== 'fallback' && getFallback(props)
    if (fallback) {
      if (typeof props.src === 'string' && props.src.includes(OSS_MEGMA_PREFIX)) {
        markSessionFailure(props.src)
      }
      setRequest({ uri: fallback, stage: 'fallback', attempt })
      return
    }
    if (url && stage === 'primary' && event?.nativeEvent?.error?.includes('The file')) {
      invalidate(url)
      setRequest({ ...request, stage: 'repair' })
      return
    }
    commitError(event)
  })

  const onError = useCallback<EngineProps['onError']>(
    event => {
      if (active.current !== batch) return
      active.current = null
      const src = batch.request.uri
      if (
        !url ||
        typeof src !== 'string' ||
        !src.includes(OSS_MEGMA_PREFIX) ||
        stage !== 'primary' ||
        hasSessionFailure(src)
      ) {
        recover(event)
        return
      }

      cancelProbe.current = probe(url, headers, timers, status => {
        if (status === 404 || status === 451 || status === -1) {
          markSessionFailure(src)
          if (status === 404) setError404(src)
          if (status === 451) setError451(src)
          recover(event)
          return
        }
        timers.after(
          RETRY_DISTANCE + 400,
          () => {
            setRequest({ uri: refreshUri(src), stage: 'refresh', attempt })
          },
          'refresh'
        )
      })
    },
    [batch, stage, attempt, url, headers, timers, recover]
  )

  const { onLoad: notifyLoad, onLoadEnd, onProgress: notifyProgress, placeholder } = props
  const onLoad = useCallback<EngineProps['onLoad']>(
    event => {
      if (active.current !== batch) return
      active.current = null
      retryCount.current = 0
      if (url) markShown(url)
      loadStore.markLoaded()
      if (!IOS && placeholder) {
        if (fade) timers.after(IMAGE_FADE_DURATION + 400, () => setAnimFinished(true), 'fade')
        else setAnimFinished(true)
      }
      notifyLoad?.(event)
      onLoadEnd?.()
    },
    [batch, fade, url, loadStore, timers, placeholder, notifyLoad, onLoadEnd]
  )

  const onMeasureError = useStableFn(() => {
    if (!loadStore.getSnapshot()) commitError()
  })

  const onProgress = useCallback<EngineProps['onProgress']>(
    event => {
      if (active.current === batch) notifyProgress?.(event)
    },
    [batch, notifyProgress]
  )

  return {
    /** 当前请求状态 */
    request,

    /** 当前图片源 */
    source,

    /** 远程图片地址 */
    url,

    /** 当前请求头 */
    headers,

    /** 是否远程地址 */
    remote,

    /** 是否播放渐显过渡 */
    fade,

    /** 渐显动画是否结束 */
    animFinished,

    /** 骨架屏加载状态 */
    loadStore,

    /** 加载成功回调 */
    onLoad,

    /** 加载失败回调 */
    onError,

    /** 尺寸测量失败回调 */
    onMeasureError,

    /** 当前失败重试次数 */
    getRetryCount: () => retryCount.current,

    /** 下载进度回调 */
    onProgress: remote && props.onProgress ? onProgress : undefined
  }
}
