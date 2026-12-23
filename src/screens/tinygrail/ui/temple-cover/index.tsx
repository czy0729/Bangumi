/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24
 *
 * 小圣杯统一圣殿封面: 外框、缺图回退、大图查看与瘦长原图顶部对齐铺满
 */
import { useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Image } from '@components'
import { stl, tinygrailOSS } from '@utils'
import TempleFrame from '../temple-frame'
import { FRAME } from '../theme'
import { memoStyles } from './styles'

import type { ReactNode } from 'react'
import type { Props } from './types'

type LoadSizeEvent = {
  nativeEvent?: { width?: number; height?: number; source?: { width?: number; height?: number } }
  source?: { width?: number; height?: number }
}

/** 瘦长判定阈值: 按宽度铺满后图片高度超过可视框 12% 以上才启用顶部对齐 */
const TALL_OVERFLOW_RATIO = 1.12

/** 按图片地址缓存原图高宽比 (来自图片自身 onLoad 事件, 不发额外请求) */
const ratioCache = new Map<string, number>()

function readRatio(event: LoadSizeEvent) {
  const payload: { width?: number; height?: number; source?: { width?: number; height?: number } } =
    event.nativeEvent ?? event
  const size = payload.source ?? payload
  return size.width && size.height ? size.height / size.width : undefined
}

function TempleCover({
  cover,
  width,
  height,
  framed = false,
  level,
  refine,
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
  const boxStyle = stl(styles.box, framed && styles.framedBox, style, { width, height })

  let content: ReactNode
  if (cover) {
    const src = tinygrailOSS(cover, 480)
    const inset = framed ? FRAME * 2 : 0
    const innerW = width - inset
    const visibleH = height - inset
    // 比例缓存来自 Image 自身的 onLoad; 未命中阈值时 innerH 恒等于 visibleH 保持原 cover
    const ratio = ratioCache.get(src)
    const innerH =
      ratio && innerW * ratio > visibleH * TALL_OVERFLOW_RATIO ? innerW * ratio : visibleH
    content = (
      <>
        <Image
          key={src}
          style={styles.fill}
          src={src}
          size={innerW}
          height={innerH}
          radius={framed ? 0 : radius}
          resizeMode='cover'
          imageViewer={imageViewer}
          imageViewerSrc={imageViewerSrc || src}
          skeletonType='tinygrail'
          event={event}
          onPress={onPress}
          onLongPress={onLongPress}
          onLoad={e => {
            const r = readRatio(e as LoadSizeEvent)
            if (!r || ratioCache.has(src)) return
            if (ratioCache.size > 500) ratioCache.clear()
            ratioCache.set(src, r)
            // 仅瘦长图需要加高画布时才更新, 普通图完全不触发二次渲染
            if (innerW * r > visibleH * TALL_OVERFLOW_RATIO) setLoadTick(t => t + 1)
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
        <TempleFrame level={level} refine={refine}>
          {content}
        </TempleFrame>
      </View>
    )
  }

  return <View style={boxStyle}>{content}</View>
}

export default observer(TempleCover)