/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * Android FastImage 与 RN fallback，渐显仅在首次加载时挂载
 */
import { useMemo, useState } from 'react'
import FastImage from 'react-native-fast-image'
import { omit } from '@utils'
import { OMIT_KEYS } from '../../image/ds'
import { withFade } from './with-fade'

import type { ImageLoadEvent, ImageURISource } from 'react-native'
import type { FastImageProps } from 'react-native-fast-image'
import type { EngineProps } from '../types'

function NativeImage({ props, source, style, remote, onLoad, onError, onProgress }: EngineProps) {
  // FastImage 修改优先级会清空当前 drawable 并重新加载。
  const [priority] = useState(props.priority || 'normal')
  const [fallback] = useState(props.fallback)
  const image = useMemo<FastImageProps['source']>(() => {
    if (!remote) return source as FastImageProps['source']
    const { uri, headers } = source as ImageURISource
    return {
      uri,
      headers: { ...headers, 'Cache-Control': 'max-age=31536000' },
      cache: 'immutable',
      priority
    }
  }, [source, remote, priority])
  const pass = {
    ...omit(props, [...OMIT_KEYS, 'fallbackSrc', 'width', 'onLoadEnd']),
    fallback,
    fadeDuration: 0
  }

  return (
    <FastImage
      {...pass}
      style={style as FastImageProps['style']}
      source={image}
      onLoad={event => onLoad(event as unknown as ImageLoadEvent)}
      onError={onError}
      onProgress={
        onProgress
          ? event =>
              onProgress({
                loaded: event?.nativeEvent?.loaded || 0,
                total: event?.nativeEvent?.total || 0
              })
          : undefined
      }
    />
  )
}

export default withFade(NativeImage)
