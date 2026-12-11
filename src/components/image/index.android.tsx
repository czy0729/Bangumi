/*
 * @Author: czy0729
 * @Date: 2026-09-06 19:14:24
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 00:21:05
 *
 * Image 组件安卓入口 (FastImage 引擎), 公共逻辑在 useImageBase
 */
import { useCallback, useMemo } from 'react'
import { observer } from 'mobx-react'
import { systemStore } from '@stores'
import { resolveImageUri } from '@utils/image'
import Error from './error'
import Local from './local'
import Placeholder from './placeholder'
import Remote from './remote'
import TextOnly from './text-only'
import ImageTouchable from './touchable'
import { useImageBase } from './useImageBase'

import type { Props as ImageProps, ImageRetryInfo } from './types'
export type { ImageProps, ImageRetryInfo }

/** 图片组件, 安卓入口 (FastImage 引擎) */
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
    cache: true,
    delay: true,
    devEventText: !!systemStore.devEvent.text,
    withPassProps: true
  })
  const { src, size, width, autoSize, autoHeight, textOnly, fadeDuration, onProgress } = props

  /** 下载进度透出: FastImage 的事件体是 { nativeEvent: { loaded, total } }, 解包成统一形态 */
  const handleProgress = useCallback(
    (event: { nativeEvent?: { loaded?: number; total?: number } }) => {
      onProgress?.({
        loaded: event?.nativeEvent?.loaded || 0,
        total: event?.nativeEvent?.total || 0
      })
    },
    [onProgress]
  )

  const imageNode = useMemo(() => {
    if (textOnly) return <TextOnly style={finalImageStyle} />

    // 加载失败: 显示错误图标
    if (ctrl.error) {
      return <Error style={finalImageStyle} size={width || size} />
    }

    if (typeof src === 'string' || typeof src === 'undefined') {
      const uri = ctrl.uri

      // 无 URI: 显示占位
      if (!uri) return <Placeholder style={finalImageStyle} />

      if (typeof uri === 'string') {
        // 安卓 autoSize 场景: 宽高未获取完前显示占位
        if ((autoSize && !ctrl.width) || (autoHeight && !ctrl.height)) {
          return <Placeholder style={finalImageStyle} />
        }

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
            onProgress={onProgress ? handleProgress : undefined}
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
    ctrl.error,
    width,
    size,
    src,
    ctrl.uri,
    autoSize,
    ctrl.width,
    autoHeight,
    ctrl.height,
    containerStyle,
    headers,
    fadeDuration,
    props.priority,
    ctrl.handleError,
    ctrl.handleLoadEnd,
    onProgress,
    handleProgress,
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
