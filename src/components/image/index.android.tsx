/*
 * @Author: czy0729
 * @Date: 2026-09-06 19:14:24
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-16 23:31:33
 *
 * Image 组件安卓入口 (FastImage 引擎, 与迁移前安卓行为保持一致)
 *
 * 渲染链路: remote 层 (reanimated fade) → 引擎 image/index.android.tsx (react-native-fast-image)
 * 缓存由 FastImage 自带磁盘 + 内存缓存承担, hooks 里的 getLocalCache 仅登记内存命中记录
 * iOS 入口 (index.ios.tsx) 已迁移 expo-image, 与本文件互不影响
 */
import { useCallback, useMemo } from 'react'
import { observer } from 'mobx-react'
import { _, systemStore } from '@stores'
import { omit } from '@utils'
import { useStableValue } from '@utils/hooks'
import { resolveImageUri } from '@utils/image'
import { EVENT } from '@constants'
import { TEXT_ONLY } from '@src/config'
import { devLog } from '../dev'
import Error from './error'
import { useImageAutoSize, useImageHeaders, useImageLoader } from './hooks'
import Local from './local'
import Placeholder from './placeholder'
import Remote from './remote'
import Skeleton from './skeleton'
import TextOnly from './text-only'
import ImageTouchable from './touchable'
import { computeImageStyles, imageViewerCallback, withDefaults } from './utils'
import { OMIT_KEYS } from './ds'
import { memoStyles } from './styles'

import type { ImageRetryInfo, Props as ImageProps, State } from './types'
export type { ImageProps, ImageRetryInfo }

/** 图片组件, 支持本地/远端图片、缓存、自动宽高、错误重试 (安卓: FastImage 引擎) */
export const Image = observer(function Image(baseProps: ImageProps) {
  // React 18 起 FC 的 defaultProps 已废弃, 改为手动合并默认值;
  // 需逐键判断 undefined 而非对象展开: 上游(如 Cover)会显式传 size: undefined,
  // 展开写法会覆盖默认值导致图片丢失宽高 (与旧版 defaultProps 行为对齐)
  // 安卓原生环境 cache / delay 恒为 true (旧实现的 !WEB 在安卓即 true)
  const props = withDefaults(baseProps, {
    autoSize: 0,
    border: false,
    borderWidth: _.hairlineWidth,
    cache: true,
    delay: true,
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
    size,
    width,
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
    errorToHide,
    fadeDuration,
    onProgress
  } = props

  const headers = useImageHeaders(src, props.headers)
  const ctrl = useImageLoader(props, headers)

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

  /** 合并计算最终样式 */
  const computedStyle = computeImageStyles(props, state, {
    borderRadius: systemStore.coverRadius || _.radiusXs,
    dev: systemStore.dev,
    fallbacked: ctrl.getFallbacked(),
    fileSize: ctrl.getSize(),
    styles,
    isDark: _.isDark,
    hairlineWidth: _.hairlineWidth,
    // 安卓下当有阴影, 层级会被提高, 导致遮挡卖点分析的可视化文字
    devEventText: !!systemStore.devEvent.text
  })
  const containerStyle = useStableValue(computedStyle.container)
  const finalImageStyle = useStableValue(computedStyle.image)

  // omit 结果缓存, src 不变时复用 (与旧实现一致)
  // 注意: 缓存的是「首次渲染时的 props 快照」, 因此需要随渲染变化的 prop 必须在下方分支里显式传递
  // (onProgress 等对外回调已在 OMIT_KEYS 中, 引擎用的解包适配器在远端分支显式传入)
  const passProps = useMemo(
    () => omit(props, OMIT_KEYS),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [src]
  )

  /** ImageViewer 回调 */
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
  let onPressHandle = onPress

  // ImageViewer 模式: 点击打开大图
  if (imageViewer) {
    onPressHandle = openViewer
  }

  /** 开发模式 onLongPress: 输出调试信息 */
  const devLongPress = useMemo(() => {
    if (!systemStore.dev) return undefined

    return () => {
      devLog(JSON.stringify({ ...ctrl.getDebugInfo(), ...props, ...state }, null, 2))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [systemStore.dev])

  function renderImage() {
    if (textOnly) return <TextOnly style={finalImageStyle} />

    // 加载失败: 显示错误图标
    if (ctrl.error) {
      return <Error style={finalImageStyle} size={width || size} />
    }

    if (typeof src === 'string' || typeof src === 'undefined') {
      const { uri } = ctrl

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
  }

  function renderSkeleton() {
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
  }

  if (ctrl.error && errorToHide) return null

  // 交互包装 (dev / onPress / onLongPress 时包 Touchable) 收敛在 touchable 子组件
  return (
    <ImageTouchable
      containerStyle={containerStyle}
      delay={props.delay}
      scale={props.scale}
      withoutFeedback={props.withoutFeedback}
      onPress={onPressHandle}
      onLongPress={devLongPress || onLongPress}
      skeleton={renderSkeleton()}
    >
      {renderImage()}
    </ImageTouchable>
  )
})

export default Image
