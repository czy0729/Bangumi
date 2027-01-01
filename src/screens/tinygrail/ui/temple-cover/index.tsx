/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 13:48:32
 *
 * 小圣杯统一圣殿封面: 外框、缺图回退、大图查看与瘦长原图顶部对齐铺满
 */
import { useEffect, useRef, useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Image, Skeleton } from '@components'
import { IMAGE_FADE_DURATION } from '@components/image/ds'
import { _ } from '@stores'
import { stl, tinygrailOSS } from '@utils'
import TempleFrame from '../temple-frame'
import { FRAME_COMPACT_SIZE } from '../temple-frame/ds'
import { FRAME, TEMPLE_COVER_SHIMMER_DARK } from '../theme'
import { memoStyles } from './styles'

import type { ReactNode } from 'react'
import type { Props } from './types'

type LoadSizeEvent = {
  nativeEvent?: { width?: number; height?: number; source?: { width?: number; height?: number } }
  source?: { width?: number; height?: number }
}

type CoverImageProps = {
  styles: ReturnType<typeof memoStyles>
  src: string
  innerW: number
  visibleH: number
  innerH: number
  radius: number
  imageViewer: boolean
  imageViewerSrc?: string
  event?: Props['event']
  onPress?: () => void
  onLongPress?: () => void
  onRatio?: (ratio: number) => void
}

/** 骨架托底常驻至图片原生淡入结束后移除 */
const SKELETON_HOLD_MS = IMAGE_FADE_DURATION + 100

/** 瘦长判定阈值: 原图高宽比大于等于 1.8 才加高画布并启用顶部对齐 */
const MIN_TALL_RATIO = 1.8

/** 按图片地址缓存原图高宽比 (来自图片自身 onLoad 事件, 不发额外请求) */
const ratioCache = new Map<string, number>()

function readRatio(event: LoadSizeEvent) {
  const payload: { width?: number; height?: number; source?: { width?: number; height?: number } } =
    event.nativeEvent ?? event
  const size = payload.source ?? payload
  return size.width && size.height ? size.height / size.width : undefined
}

/**
 * 底层骨架第 0 帧就在 <Image> 后方常驻, 避免 Image 内置骨架 120ms 延迟窗口露出白色 box 底色;
 * 图片在骨架上方正常走原生淡入, 淡入结束后再撤掉底层骨架 (被不透明图片完全覆盖, 卸载不可见)
 */
function CoverImage({
  styles,
  src,
  innerW,
  visibleH,
  innerH,
  radius,
  imageViewer,
  imageViewerSrc,
  event,
  onPress,
  onLongPress,
  onRatio
}: CoverImageProps) {
  const [skeletonShown, setSkeletonShown] = useState(true)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const clearSkeletonTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  return (
    <>
      {skeletonShown && (
        <View
          style={[styles.skeletonFill, { width: innerW, height: visibleH }]}
          pointerEvents='none'
        >
          <Skeleton
            width={innerW}
            height={visibleH}
            type='tinygrail'
            shimmerColors={_.isDark ? TEMPLE_COVER_SHIMMER_DARK : undefined}
          />
        </View>
      )}
      <Image
        style={styles.fill}
        src={src}
        size={innerW}
        height={innerH}
        radius={radius}
        resizeMode='cover'
        skeleton={false}
        placeholder={false}
        imageViewer={imageViewer}
        imageViewerSrc={imageViewerSrc || src}
        event={event}
        onPress={onPress}
        onLongPress={onLongPress}
        onLoad={e => {
          const r = readRatio(e as LoadSizeEvent)
          if (r) onRatio?.(r)
          clearSkeletonTimer()
          timerRef.current = setTimeout(() => setSkeletonShown(false), SKELETON_HOLD_MS)
        }}
        onError={() => {
          clearSkeletonTimer()
          setSkeletonShown(false)
        }}
      />
    </>
  )
}

function TempleCover({
  cover,
  size = 480,
  width,
  height,
  framed = false,
  level,
  refine,
  tone,
  radius: frameRadius,
  radius = 0,
  fallback,
  style,
  imageViewer = true,
  imageViewerSrc,
  event,
  onPress,
  onLongPress,
  children
}: Props) {
  const styles = memoStyles()
  const [, setLoadTick] = useState(0)
  const ratioRef = useRef<{ src: string; ratio: number } | null>(null)
  const boxStyle = stl(
    styles.box,
    framed && styles.framedBox,
    framed && frameRadius !== undefined && { borderRadius: frameRadius },
    style,
    { width, height }
  )

  let content: ReactNode
  if (cover) {
    const src = tinygrailOSS(cover, size)
    const inset = framed ? FRAME * 2 : 0
    const innerW = width - inset
    const visibleH = height - inset
    // 比例缓存来自 Image 自身的 onLoad; 未命中阈值时 innerH 恒等于 visibleH 保持原 cover
    const ratio = (ratioRef.current?.src === src && ratioRef.current.ratio) || ratioCache.get(src)
    const innerH = ratio && ratio >= MIN_TALL_RATIO ? innerW * ratio : visibleH
    content = (
      <>
        <CoverImage
          key={src}
          styles={styles}
          src={src}
          innerW={innerW}
          visibleH={visibleH}
          innerH={innerH}
          radius={framed ? 0 : radius}
          imageViewer={imageViewer}
          imageViewerSrc={imageViewerSrc}
          event={event}
          onPress={onPress}
          onLongPress={onLongPress}
          onRatio={r => {
            ratioRef.current = { src, ratio: r }
            if (!ratioCache.has(src)) {
              if (ratioCache.size >= 500) {
                const oldest = ratioCache.keys().next().value as string | undefined
                if (oldest !== undefined) ratioCache.delete(oldest)
              }
              ratioCache.set(src, r)
            }
            // 同一封面的其他实例可能已写入缓存, 但本实例首帧未命中比率, 仍需自身重渲染
            if (r >= MIN_TALL_RATIO && ratio !== r) setLoadTick(t => t + 1)
          }}
        />
        {children}
      </>
    )
  } else {
    content = (
      <>
        {fallback && <View style={styles.fallback}>{fallback}</View>}
        {children}
      </>
    )
  }

  if (framed) {
    return (
      <View style={boxStyle}>
        <TempleFrame
          level={level}
          refine={refine}
          tone={tone}
          radius={frameRadius}
          compact={Math.min(width, height) <= FRAME_COMPACT_SIZE}
        >
          {content}
        </TempleFrame>
      </View>
    )
  }

  return <View style={boxStyle}>{content}</View>
}

export default observer(TempleCover)
