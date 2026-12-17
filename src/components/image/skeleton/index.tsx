/*
 * @Author: czy0729
 * @Date: 2023-04-12 09:06:35
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 00:00:00
 */
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { observer } from 'mobx-react'
import { _, systemStore } from '@stores'
import { ensureCacheLimit } from '@utils/cache'
import { WEB } from '@constants'
import { useInViewVisible } from '../../in-view/context'
import { Skeleton as SkeletonComp } from '../../skeleton'
import { getUriKey, isSkeletonEnabled } from './utils'

import type { Props } from './types'

const LOADED_URI_CACHE_MAX = 1000

const SKELETON_DELAY = 120

const SKELETON_DURATION = 12000

/**
 * 缓存已展示满 SKELETON_DURATION 的 uri，避免重复显示骨架屏
 * - 有界集合, 超出后最早的 uri 会重新显示一次骨架屏
 */
const loadedUriCache = new Map<string, boolean>()

function Skeleton({ style, uri, type, textOnly, placeholder, loadStore }: Props) {
  const uriKey = getUriKey(uri)

  /** 已过 120ms 延迟窗口的 uri, 与当前 uri 一致才展示 */
  const [delayUri, setDelayUri] = useState('')

  /** 只让 Skeleton 订阅加载完成, 避免 Image 自身因 loaded 重渲染 */
  const loaded = useSyncExternalStore(
    loadStore.subscribe,
    loadStore.getSnapshot,
    loadStore.getSnapshot
  )

  /** InView keepMounted: 不可见时不显示骨架动画 */
  const inViewVisible = useInViewVisible()

  const layout = useMemo(() => {
    const flattened = _.flatten(style)
    const w = flattened?.width
    const h = flattened?.height
    if (typeof w === 'number' && typeof h === 'number') return { width: w, height: h }

    return null
  }, [style])

  /** 进入骨架流程的前置条件 (不含 120ms 延迟) */
  const enabled = isSkeletonEnabled({
    uriKey,
    hasLayout: !!layout,
    inViewVisible,
    loaded,
    textOnly,
    placeholder,
    web: WEB,
    imageSkeleton: !!systemStore.setting.imageSkeleton,
    cached: loadedUriCache.has(uriKey)
  })

  /** uri 或前置条件变化后, 旧的延迟记录作废 */
  useEffect(() => {
    setDelayUri(prev => (prev && (!enabled || prev !== uriKey) ? '' : prev))
  }, [enabled, uriKey])

  /** 120ms 延迟窗口内完成加载则不进入展示 */
  useEffect(() => {
    if (!enabled || delayUri === uriKey) return

    const timer = setTimeout(() => {
      if (!loadStore.getSnapshot() && !loadedUriCache.has(uriKey)) setDelayUri(uriKey)
    }, SKELETON_DELAY)
    return () => clearTimeout(timer)
  }, [enabled, delayUri, uriKey, loadStore])

  const showSkeleton = enabled && delayUri === uriKey

  /** 骨架最多展示 SKELETON_DURATION, 超时记入缓存不再重复进入 */
  useEffect(() => {
    if (!showSkeleton) return

    const timer = setTimeout(() => {
      setDelayUri('')
      loadedUriCache.set(uriKey, true)
      ensureCacheLimit(loadedUriCache, LOADED_URI_CACHE_MAX)
    }, SKELETON_DURATION)

    return () => clearTimeout(timer)
  }, [showSkeleton, uriKey])

  if (!showSkeleton) return null

  return <SkeletonComp type={type} width={layout.width} height={layout.height} />
}

export default observer(Skeleton)
