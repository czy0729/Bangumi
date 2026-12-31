/*
 * @Author: czy0729
 * @Date: 2026-06-06
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-16 00:46:05
 */
import { useCallback, useMemo, useRef } from 'react'
import {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue
} from 'react-native-reanimated'
import { _ } from '@stores'
import { getMaskColors, getMaskOverflow } from './utils'

import type { LayoutChangeEvent, NativeSyntheticEvent, NativeScrollEvent } from 'react-native'
import type { MaskColors } from '../types'

/** 水平滚动遮罩 hook */
export function useMask(color: MaskColors, middleAlpha: number = 0.06, initialX: number = 0) {
  const scrollX = useSharedValue(initialX)
  const contentWidth = useSharedValue(-1)
  const containerWidth = useSharedValue(0)

  const handleLayout = useCallback(
    (e: LayoutChangeEvent) => {
      containerWidth.value = e.nativeEvent.layout.width
    },
    [containerWidth]
  )

  const handleContentSizeChange = useCallback(
    (w: number) => {
      contentWidth.value = w
    },
    [contentWidth]
  )

  const handleScroll = useCallback(
    (evt: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollX.value = evt.nativeEvent.contentOffset.x
    },
    [scrollX]
  )

  const leftMaskStyleValue = useAnimatedStyle(() => ({
    opacity: interpolate(scrollX.value, [0, 20], [0, 1], Extrapolation.CLAMP)
  }))

  const rightMaskStyleValue = useAnimatedStyle(() => {
    const maxScroll = getMaskOverflow(contentWidth.value, containerWidth.value)
    return {
      opacity:
        maxScroll < 0
          ? 1
          : interpolate(scrollX.value, [maxScroll - 20, maxScroll], [1, 0], Extrapolation.CLAMP)
    }
  })

  /**
   * Reanimated 每次渲染都会返回新的 style 包装对象, 但内部引用的 viewDescriptors/initial/viewsRef 不变,
   * 固定首次结果避免每次重渲染都向 Mask/MaskGradient 传递新引用
   */
  const leftMaskStyleRef = useRef(leftMaskStyleValue)
  const rightMaskStyleRef = useRef(rightMaskStyleValue)
  const leftMaskStyle = leftMaskStyleRef.current
  const rightMaskStyle = rightMaskStyleRef.current

  /**
   * 遮罩颜色
   *  - 依赖 rgb 的"值"而不是颜色数组的引用: 主题切换后颜色变了必须重算, 用引用比较不可靠
   *    (曾经导致切主题后遮罩还是旧颜色 —— 引用没被判定为变化, useMemo 就永远不重算,
   *    下游 memo(MaskGradient) 拿到恒定引用也不重渲染)
   *  - 值不变时 rgb 字符串不变, useMemo 不重算 → 引用保持稳定, memo(MaskGradient) 的优化依然有效
   * */
  const rgb = (color || _.colorPlainRaw).join()
  const maskColors = useMemo(() => getMaskColors(rgb, middleAlpha), [rgb, middleAlpha])

  return {
    leftMaskStyle,
    rightMaskStyle,
    maskColors,
    handleLayout,
    handleContentSizeChange,
    handleScroll
  }
}
