/*
 * @Author: czy0729
 * @Date: 2026-09-06 19:14:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 00:21:31
 *
 * Image 组件默认入口 (iOS, expo-image 引擎), 公共逻辑在 useImageBase
 */
import { useCallback, useMemo } from 'react'
import { observer } from 'mobx-react'
import { Image as ExpoImage } from 'expo-image'
import { systemStore } from '@stores'
import { ensureCacheLimit } from '@utils/cache'
import { resolveImageUri } from '@utils/image'
import { DOGE_CDN_IMG_DEFAULT } from '@constants'
import Error from './error'
import Placeholder from './placeholder'
import TextOnly from './text-only'
import ImageTouchable from './touchable'
import { useImageBase } from './useImageBase'
import { IMAGE_FADE_DURATION } from './ds'

import type { ImageErrorEvent, ImageLoadEvent } from 'react-native'
import type {
  ImageLoadEventData as ExpoImageLoadEventData,
  ImageSource as ExpoImageSource
} from 'expo-image'
import type { ImageProgressEvent, Props as ImageProps, ImageRetryInfo } from './types'
export type { ImageProps, ImageRetryInfo }

/** RN Image resizeMode → expo-image contentFit 映射 (两端默认值一致, 均为 cover) */
const CONTENT_FIT: Record<string, 'cover' | 'contain' | 'fill' | 'none' | 'scale-down'> = {
  cover: 'cover',
  contain: 'contain',
  stretch: 'fill',
  center: 'scale-down',
  // expo-image 无平铺模式, 退化 cover
  repeat: 'cover'
}

/** 播放记录上限, 超出后最早的图片会重新播放一次过渡, 不影响正确性 */
const SHOWN_MEMO_MAX = 500

/** 已播放过渐出的图片地址, 同一地址仅首次显示过渡 (对齐安卓 remote 层的 memo 行为) */
const shownMemo = new Map<string, boolean>()
shownMemo.set(DOGE_CDN_IMG_DEFAULT, true)

/** 图片组件, iOS 入口 (expo-image 引擎) */
export const Image = observer(function Image(baseProps: ImageProps) {
  const {
    props,
    headers,
    ctrl,
    containerStyle,
    finalImageStyle,
    onPressHandle,
    onLongPress,
    skeletonNode,
    hidden
  } = useImageBase(baseProps, {
    cache: true,
    delay: true,
    devEventText: false,
    withPassProps: false
  })
  const {
    src,
    size,
    width,
    autoSize,
    autoHeight,
    textOnly,
    imageViewer,
    fadeDuration,
    onProgress
  } = props

  // 稳定引用解构, 供下方 useCallback 依赖使用
  const { handleLoadEnd: onLoaderLoadEnd, handleError: onLoaderError } = ctrl

  /** 渐出过渡: 由 expo-image transition 接管 (替代 remote 层 reanimated fade); 本地图片无地址 key, 不播过渡 (对齐安卓/Web) */
  const uriKey = typeof src === 'string' ? src : ''
  const transition =
    systemStore.setting.imageFadeIn && fadeDuration !== 0 && uriKey && !shownMemo.has(uriKey)
      ? IMAGE_FADE_DURATION
      : 0

  const handleLoadEnd = useCallback(() => {
    onLoaderLoadEnd()

    // 过渡播放完后记录, 避免同一地址再次播放 (对齐 remote 层行为)
    if (transition && uriKey) {
      setTimeout(() => {
        shownMemo.set(uriKey, true)
        ensureCacheLimit(shownMemo, SHOWN_MEMO_MAX)
      }, IMAGE_FADE_DURATION + 100)
    }
  }, [onLoaderLoadEnd, transition, uriKey])

  /** expo-image 错误事件适配: ImageErrorEventData.error → useImageLoader 的 RN 事件结构 */
  const handleError = useCallback(
    ({ error }: { error?: string }) => {
      onLoaderError({ nativeEvent: { error: error || '' } } as ImageErrorEvent)
    },
    [onLoaderError]
  )

  /** 下载进度透出: expo-image 的事件体与统一形态一致, 只需透传 */
  const handleProgress = useCallback(
    (event: ImageProgressEvent) => {
      onProgress?.(event)
    },
    [onProgress]
  )

  /** resizeMode 透传转 contentFit, 未传时用两端一致的默认值 cover */
  const contentFit =
    (typeof props.resizeMode === 'string' && CONTENT_FIT[props.resizeMode]) || 'cover'

  /**
   * 默认缓存策略: 远程图在长列表里数量最多, memory-disk 会让解码位图常驻内存,
   * 是 iOS 上内存持续上涨的主要来源之一; 默认只保留磁盘缓存 (回看时重新解码)
   * 大图查看 (imageViewer) 需要来回切换, 保留内存缓存避免反复全屏解码
   */
  const defaultCachePolicy = imageViewer ? 'memory-disk' : 'disk'

  /** RN Image 透传 props 中 expo-image 仍支持的着色, 显式白名单转发 */
  const tintColor = props.tintColor
  const onLoadProp = props.onLoad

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
        // autoSize 场景宽高未测得前显示占位, 避免先按兜底尺寸渲染再跳变到实测尺寸
        if ((autoSize && !ctrl.width) || (autoHeight && !ctrl.height)) {
          return <Placeholder style={finalImageStyle} />
        }

        const finalUri = resolveImageUri(uri)
        return (
          <ExpoImage
            style={finalImageStyle}
            source={{
              uri: finalUri,
              headers: {
                ...headers,
                'Cache-Control': 'max-age=31536000'
              }
            }}
            contentFit={contentFit}
            cachePolicy={props.cachePolicy || defaultCachePolicy}
            priority={props.priority}
            blurRadius={props.blurRadius}
            tintColor={tintColor as string}
            transition={transition}
            recyclingKey={uriKey || undefined}
            onLoad={
              onLoadProp
                ? (event: ExpoImageLoadEventData) =>
                    onLoadProp({ nativeEvent: event } as unknown as ImageLoadEvent)
                : undefined
            }
            onLoadEnd={handleLoadEnd}
            onError={handleError}
            onProgress={onProgress ? handleProgress : undefined}
          />
        )
      }
    }

    // 本地图片 (require 的 number 或 ImageSource 对象): expo-image 原生支持, 直接渲染
    return (
      <ExpoImage
        style={finalImageStyle}
        source={src as unknown as ExpoImageSource | number}
        contentFit={contentFit}
        blurRadius={props.blurRadius}
        tintColor={tintColor as string}
        transition={transition}
        recyclingKey={uriKey || undefined}
        onLoadEnd={handleLoadEnd}
        onError={handleError}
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
    headers,
    contentFit,
    props.cachePolicy,
    defaultCachePolicy,
    props.priority,
    props.blurRadius,
    tintColor,
    transition,
    uriKey,
    handleLoadEnd,
    onLoadProp,
    handleError,
    onProgress,
    handleProgress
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
