/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * iOS expo-image 适配
 */
import { memo, useMemo } from 'react'
import { Image } from 'expo-image'
import useStableFn from '@utils/hooks/useStableFn'
import { FADE_DURATION } from './fade'

import type { ImageErrorEvent, ImageLoadEvent } from 'react-native'
import type { ImageErrorEventData, ImageLoadEventData, ImageSource } from 'expo-image'
import type { EngineProps } from '../types'

const FIT: Record<string, 'cover' | 'contain' | 'fill' | 'scale-down'> = {
  cover: 'cover',
  contain: 'contain',
  stretch: 'fill',
  center: 'scale-down',
  repeat: 'cover'
} as const

function Engine({ props, source, style, remote, fade, onLoad, onError, onProgress }: EngineProps) {
  const image = useMemo(() => {
    if (!remote) return source as ImageSource | number
    const { uri, headers } = source as ImageSource
    return { uri, headers: { ...headers, 'Cache-Control': 'max-age=31536000' } }
  }, [remote, source])

  // 稳定回调，避免父级重渲染时 expo-image 重建 source 并取消加载
  const handleLoadStart = useStableFn(() => {
    props.onLoadStart?.()
  })
  const handleLoad = useStableFn((event: ImageLoadEventData) => {
    onLoad({ nativeEvent: event } as unknown as ImageLoadEvent)
  })
  const handleError = useStableFn(({ error }: ImageErrorEventData) => {
    onError({ nativeEvent: { error } } as ImageErrorEvent)
  })

  return (
    <Image
      style={style}
      source={image}
      contentFit={FIT[props.resizeMode] || 'cover'}
      cachePolicy={
        remote ? props.cachePolicy || (props.imageViewer ? 'memory-disk' : 'disk') : undefined
      }
      priority={props.priority || 'normal'}
      blurRadius={props.blurRadius}
      tintColor={props.tintColor as string}
      transition={fade ? FADE_DURATION : 0}
      recyclingKey={remote ? (image as ImageSource).uri : undefined}
      onLoadStart={props.onLoadStart ? handleLoadStart : undefined}
      onLoad={handleLoad}
      onError={handleError}
      onProgress={onProgress}
    />
  )
}

export default memo(Engine)
