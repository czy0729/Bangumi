/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * Web 远程图懒加载与第三方图床 Referer 策略
 */
import { memo, useState } from 'react'
import { Image as RNImage } from 'react-native'
import { _ } from '@stores'
import { omit } from '@utils'
import { OMIT_KEYS } from '../../image/ds'

import type { CSSProperties } from 'react'
import type { ImageErrorEvent, ImageLoadEvent, ImageURISource } from 'react-native'
import type { EngineProps } from '../types'

const FIT: Record<string, CSSProperties['objectFit']> = {
  cover: 'cover',
  contain: 'contain',
  stretch: 'fill',
  center: 'scale-down',
  repeat: 'cover'
} as const

function Engine({ props, style, source, remote, fade: initialFade, onLoad, onError }: EngineProps) {
  const [fade] = useState(initialFade)
  const [loaded, setLoaded] = useState(false)
  const { uri, headers } = source as ImageURISource
  const { autoSize, autoHeight, resizeMode, blurRadius, accessibilityLabel } = props
  const noReferrer = !!headers?.Referer && !headers.Referer.includes('bgm.tv')
  if (!remote || (!noReferrer && (resizeMode === 'repeat' || props.tintColor || props.onLayout))) {
    const pass = omit(props, [...OMIT_KEYS, 'width', 'fallbackSrc', 'onLoadEnd'])
    return <RNImage {...pass} style={style} source={source} onLoad={onLoad} onError={onError} />
  }

  return (
    <img
      style={{
        display: 'block',
        boxSizing: 'border-box',
        borderStyle: 'solid',
        borderWidth: 0,
        ...(_.flatten(style) as CSSProperties),
        objectFit: FIT[resizeMode] || 'cover',
        ...(autoSize && {
          maxWidth: typeof autoSize === 'number' ? autoSize : '100%',
          height: 'auto'
        }),
        ...(autoHeight && { width: 'auto', height: autoHeight }),
        ...(blurRadius && { filter: `blur(${blurRadius}px)` }),
        ...(fade && { opacity: loaded ? 1 : 0, transition: 'opacity 0.12s ease-in-out' })
      }}
      alt={accessibilityLabel || ''}
      src={uri}
      loading='lazy'
      referrerPolicy={noReferrer ? 'no-referrer' : undefined}
      onLoad={event => {
        if (fade) setLoaded(true)
        const { naturalWidth: width, naturalHeight: height } = event.currentTarget as unknown as {
          naturalWidth: number
          naturalHeight: number
        }
        onLoad({ nativeEvent: { source: { uri, width, height } } } as ImageLoadEvent)
      }}
      onError={() => onError({ nativeEvent: { error: 'Image load failed' } } as ImageErrorEvent)}
    />
  )
}

export default memo(Engine)
