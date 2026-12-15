/*
 * @Author: czy0729
 * @Date: 2023-04-12 09:06:35
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 */
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { observer } from 'mobx-react'
import { _, systemStore } from '@stores'
import { ensureCacheLimit } from '@utils/cache'
import { WEB } from '@constants'
import { useInViewVisible } from '../../in-view/context'
import { Skeleton as SkeletonComp } from '../../skeleton'

import type { Props } from './types'

const LOADED_URI_CACHE_MAX = 1000

const SKELETON_DELAY = 120

/**
 * 缓存已加载的 uri，避免重复显示骨架屏
 * - 有界集合, 超出后最早的 uri 会重新显示一次骨架屏
 */
const loadedUriCache = new Map<string, boolean>()

function Skeleton({ style, uri, type, textOnly, placeholder, loadStore }: Props) {
  const uriStr = String(uri)
  const [skeletonUri, setSkeletonUri] = useState<string | null>(null)

  useEffect(() => {
    setSkeletonUri(null)
    if (loaded) return

    const timer = setTimeout(() => {
      if (!loadStore.getSnapshot()) setSkeletonUri(uriStr)
    }, SKELETON_DELAY)
    return () => clearTimeout(timer)
  }, [loadStore, loaded, uriStr])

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

  const showSkeleton = skeletonUri === uriStr && !loaded

  // 判断是否应该跳过骨架屏
  const shouldSkipSkeleton =
    !inViewVisible ||
    !layout ||
    loaded ||
    !showSkeleton ||
    loadedUriCache.has(uriStr) ||
    !systemStore.setting.imageSkeleton ||
    WEB ||
    textOnly ||
    !placeholder

  useEffect(() => {
    if (shouldSkipSkeleton) return

    const timer = setTimeout(() => {
      setSkeletonUri(null)
      loadedUriCache.set(uriStr, true)
      ensureCacheLimit(loadedUriCache, LOADED_URI_CACHE_MAX)
    }, 12000)

    return () => clearTimeout(timer)
  }, [shouldSkipSkeleton, uriStr])

  if (shouldSkipSkeleton) return null

  return <SkeletonComp type={type} width={layout.width} height={layout.height} />
}

export default observer(Skeleton)
