/*
 * @Author: czy0729
 * @Date: 2026-12-12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 00:21:36
 *
 * Image 三端共用的状态计算与骨架节点
 */
import { useMemo } from 'react'
import { _, systemStore } from '@stores'
import { omit } from '@utils'
import { useStableValue } from '@utils/hooks'
import { EVENT } from '@constants'
import { TEXT_ONLY } from '@src/config'
import { devLog } from '../dev'
import { useImageAutoSize, useImageHeaders, useImageLoader } from './hooks'
import Skeleton from './skeleton'
import { computeImageStyles, imageViewerCallback, withDefaults } from './utils'
import { OMIT_KEYS } from './ds'
import { memoStyles } from './styles'

import type { Props as ImageProps, ImageRetryInfo, State } from './types'

export type { ImageProps, ImageRetryInfo }

/** 平台入口传入的默认值与开关 */
export type ImageBaseOptions = {
  cache: boolean
  delay: boolean
  devEventText: boolean
  withPassProps: boolean
}

/** 默认值 / headers / loader / autoSize / 样式 / ImageViewer / 调试长按 / 骨架 */
export function useImageBase(baseProps: ImageProps, options: ImageBaseOptions) {
  const props = withDefaults(baseProps, {
    autoSize: 0,
    border: false,
    borderWidth: _.hairlineWidth,
    cache: options.cache,
    delay: options.delay,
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
  const {
    src,
    autoSize,
    autoHeight,
    placeholder,
    skeleton,
    skeletonType,
    textOnly,
    imageViewer,
    imageViewerSrc,
    event,
    onPress,
    onLongPress,
    errorToHide
  } = props

  const headers = useImageHeaders(src, props.headers)
  const ctrl = useImageLoader(props, headers)

  useImageAutoSize({
    uri: ctrl.uri,
    src,
    autoSize,
    autoHeight,
    headers,
    onSize: ctrl.setSize,
    onError: ctrl.commitError
  })

  const styles = memoStyles()

  const state: State = {
    uri: ctrl.uri,
    width: ctrl.width,
    height: ctrl.height,
    loaded: ctrl.loaded,
    animFinished: ctrl.animFinished,
    error: ctrl.error
  }

  const computedStyle = computeImageStyles(props, state, {
    borderRadius: systemStore.coverRadius || _.radiusXs,
    dev: systemStore.dev,
    fallbacked: ctrl.getFallbacked(),
    fileSize: ctrl.getSize(),
    styles,
    isDark: _.isDark,
    hairlineWidth: _.hairlineWidth,
    devEventText: options.devEventText
  })
  const containerStyle = useStableValue(computedStyle.container)
  const finalImageStyle = useStableValue(computedStyle.image)

  const passProps = useMemo(
    () => (options.withPassProps ? omit(props, OMIT_KEYS) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [src]
  )

  const openViewer = useMemo(
    () =>
      imageViewerCallback({
        imageViewerSrc,
        uri: state.uri,
        src,
        headers,
        event
      }),
    [imageViewerSrc, state.uri, src, headers, event]
  )

  const devLongPress = useMemo(() => {
    if (!systemStore.dev) return undefined

    return () => {
      devLog(JSON.stringify({ ...ctrl.getDebugInfo(), ...props, ...state }, null, 2))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [systemStore.dev])

  const skeletonNode = useMemo(() => {
    if (!skeleton) return null

    return (
      <Skeleton
        style={finalImageStyle}
        uri={state.uri}
        type={skeletonType}
        textOnly={textOnly}
        placeholder={placeholder}
        loadStore={ctrl.loadStore}
      />
    )
  }, [skeleton, finalImageStyle, state.uri, skeletonType, textOnly, placeholder, ctrl.loadStore])

  return {
    props,
    state,
    headers,
    ctrl,
    containerStyle,
    finalImageStyle,
    passProps,
    onPressHandle: imageViewer ? openViewer : onPress,
    onLongPress: devLongPress || onLongPress,
    skeletonNode,
    hidden: ctrl.error && errorToHide
  }
}
