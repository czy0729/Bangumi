/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 03:30:00
 *
 * 三端图片入口，按图片源隔离加载生命周期
 */
import { memo } from 'react'
import { observer } from 'mobx-react'
import { _, systemStore } from '@stores'
import useStableFn from '@utils/hooks/useStableFn'
import useStableValue from '@utils/hooks/useStableValue'
import { getDirectImageUri } from '@utils/image'
import { EVENT, IOS, WEB } from '@constants'
import { TEXT_ONLY } from '@src/config'
import { devLog } from '../dev'
import Error from '../image/error'
import Placeholder from '../image/placeholder'
import Skeleton from '../image/skeleton'
import { memoStyles } from '../image/styles'
import TextOnly from '../image/text-only'
import ImageTouchable from '../image/touchable'
import { computeImageStyles, imageViewerCallback, withDefaults } from '../image/utils'
import { useInViewVisible } from '../in-view/context'
import Engine from './engine'
import { useImageLoader, useImageSize } from './hooks'
import { getLoadSize } from './hooks/useImageSize'
import { isSourceArray, requestHeaders } from './source'

import type { Props as ImageProps } from './types'
export type { Props as ImageProps, ImageRetryInfo } from './types'

const Picture = observer(function Picture(input: ImageProps) {
  const props = withDefaults(input, {
    autoSize: 0,
    border: false,
    borderWidth: _.hairlineWidth,
    cache: !WEB,
    delay: !WEB,
    event: EVENT,
    imageViewer: false,
    withoutFeedback: false,
    placeholder: true,
    shadow: false,
    size: 40,
    textOnly: TEXT_ONLY,
    priority: 'normal',
    skeleton: true
  })
  const { src, autoSize, autoHeight, textOnly, placeholder, imageViewerSrc, event } = props
  const visible = useInViewVisible()
  const fade = props.fadeDuration !== 0 && (WEB || systemStore.setting.imageFadeIn)
  const loader = useImageLoader(props, visible, fade)
  const {
    request,
    url,
    headers,
    loadStore,
    onLoad,
    onError,
    onProgress,
    getRetryCount
  } = loader
  const { uri, error, stage, attempt } = request
  const { width, height, needed, measured, pending, setLoadedSize } = useImageSize({
    uri: WEB ? undefined : url,
    headers,
    autoSize,
    autoHeight
  })
  const handleLoad = useStableFn((event: Parameters<typeof onLoad>[0]) => {
    const size = getLoadSize(event)
    if (size) setLoadedSize(size.width, size.height)
    onLoad(event)
  })
  const layout = computeImageStyles(
    needed && !measured && loadStore.getSnapshot()
      ? { ...props, autoSize: 0, autoHeight: 0 }
      : props,
    {
      uri,
      width,
      height,
      error: !!error,
      loaded: loadStore.getSnapshot(),
      animFinished: loader.animFinished
    },
    {
      borderRadius: systemStore.coverRadius || _.radiusXs,
      dev: systemStore.dev,
      fallbacked: stage === 'fallback',
      fileSize: 0,
      styles: memoStyles(),
      isDark: _.isDark,
      hairlineWidth: _.hairlineWidth,
      devEventText: !IOS && !!systemStore.devEvent.text
    }
  )
  const containerStyle = useStableValue(layout.container)
  const style = useStableValue(layout.image)
  const openViewer = useStableFn(() => {
    const target = imageViewerSrc?.startsWith('http') ? imageViewerSrc : uri
    imageViewerCallback({
      imageViewerSrc,
      uri,
      src,
      event,
      headers: requestHeaders(props, target)
    })()
  })
  const debug = useStableFn(() => {
    devLog(
      JSON.stringify(
        {
          ...props,
          headers: undefined,
          ...request,
          retryCount: getRetryCount(),
          width,
          height,
          loaded: loadStore.getSnapshot()
        },
        null,
        2
      )
    )
  })

  if (error && props.errorToHide) return null

  let content
  if (textOnly) {
    content = <TextOnly style={style} />
  } else if (error) {
    content = <Error style={style} size={props.width || props.size} />
  } else if (!loader.source || (pending && !loadStore.getSnapshot())) {
    content = <Placeholder style={style} />
  } else {
    content = (
      <Engine
        key={`${stage}:${attempt}`}
        props={input}
        source={loader.source}
        style={style}
        containerStyle={containerStyle}
        remote={loader.remote}
        fade={loader.fade}
        onLoad={handleLoad}
        onError={onError}
        onProgress={onProgress}
      />
    )
  }

  return (
    <ImageTouchable
      containerStyle={containerStyle}
      delay={props.delay}
      scale={props.scale}
      withoutFeedback={props.withoutFeedback}
      onPress={props.imageViewer ? openViewer : props.onPress}
      onLongPress={systemStore.dev ? debug : props.onLongPress}
      skeleton={
        !WEB &&
        props.skeleton &&
        placeholder &&
        !!url && (
          <Skeleton
            style={style}
            uri={uri}
            type={props.skeletonType}
            placeholder={placeholder}
            loadStore={loadStore}
          />
        )
      }
    >
      {content}
    </ImageTouchable>
  )
})

export const Image = memo(function Image(props: ImageProps) {
  const { src } = props
  const key = isSourceArray(src)
    ? `array:${src.map(item => item.uri).join('\n')}`
    : typeof src === 'object'
    ? `object:${src?.uri}`
    : `${typeof src}:${getDirectImageUri(src)}`
  return <Picture key={key} {...props} />
})

export default Image
