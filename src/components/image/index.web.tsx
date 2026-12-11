/*
 * @Author: czy0729
 * @Date: 2026-09-06 19:14:42
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 00:15:47
 *
 * Image 组件 Web 入口 (DOM / RN Web 引擎), 公共逻辑在 useImageBase
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { systemStore } from '@stores'
import { resolveImageUri } from '@utils/image'
import Local from './local'
import Placeholder from './placeholder'
import Remote from './remote'
import TextOnly from './text-only'
import ImageTouchable from './touchable'
import { useImageBase } from './useImageBase'

import type { Props as ImageProps, ImageRetryInfo } from './types'
export type { ImageProps, ImageRetryInfo }

/** 图片组件, Web 入口 (DOM / RN Web 引擎) */
export const Image = observer(function Image(baseProps: ImageProps) {
  const {
    props,
    headers,
    ctrl,
    containerStyle,
    finalImageStyle,
    passProps,
    onPressHandle,
    onLongPress,
    skeletonNode,
    hidden
  } = useImageBase(baseProps, {
    cache: false,
    delay: false,
    devEventText: !!systemStore.devEvent.text,
    withPassProps: true
  })
  const { src, autoSize, autoHeight, textOnly, fadeDuration } = props

  const imageNode = useMemo(() => {
    if (textOnly) return <TextOnly style={finalImageStyle} />

    if (typeof src === 'string' || typeof src === 'undefined') {
      const uri = ctrl.uri

      // 无 URI: 显示占位
      if (!uri) return <Placeholder style={finalImageStyle} />

      if (typeof uri === 'string') {
        const finalUri = resolveImageUri(uri)
        return (
          <Remote
            {...passProps}
            style={finalImageStyle}
            containerStyle={containerStyle}
            headers={headers}
            uri={finalUri}
            autoSize={autoSize}
            autoHeight={autoHeight}
            fadeDuration={fadeDuration}
            priority={props.priority}
            onError={ctrl.handleError}
            onLoadEnd={ctrl.handleLoadEnd}
          />
        )
      }
    }

    // 本地图片直接渲染
    return (
      <Local
        {...passProps}
        style={finalImageStyle}
        headers={props.headers}
        overrideHeaders={headers}
        src={src}
        onError={ctrl.handleError}
        onLoadEnd={ctrl.handleLoadEnd}
      />
    )
  }, [
    textOnly,
    finalImageStyle,
    src,
    ctrl.uri,
    ctrl.handleError,
    ctrl.handleLoadEnd,
    containerStyle,
    headers,
    autoSize,
    autoHeight,
    fadeDuration,
    props.priority,
    props.headers,
    passProps
  ])

  if (hidden) return null

  return (
    <ImageTouchable
      containerStyle={containerStyle}
      delay={props.delay}
      scale={props.scale}
      withoutFeedback={props.withoutFeedback}
      onPress={onPressHandle}
      onLongPress={onLongPress}
      skeleton={skeletonNode}
    >
      {imageNode}
    </ImageTouchable>
  )
})

export default Image
