/*
 * @Author: czy0729
 * @Date: 2024-05-08 21:07:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 15:00:00
 */
import { useLayoutEffect, useRef } from 'react'
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming
} from 'react-native-reanimated'
import { _ } from '@stores'
import { isAnimationDisabled } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import { COLLECTION_STATUS } from '@constants'
import { SPRING_CONFIG } from './ds'

import type { LayoutChangeEvent } from 'react-native'
import type { Props } from './types'

export function useStatusBtnGroup(value: Props['value']) {
  const colors = [
    _.colorMain,
    _.colorWarning,
    _.colorPrimary,
    _.colorWait,
    _.select(_.colorBg, 'rgb(96, 96, 96)')
  ]
  const index = COLLECTION_STATUS.findIndex(item => item.value === value)
  const tint = colors[index] || 'transparent'
  const selected = useRef({ index, tint })
  const background = useSharedValue<string>(tint)
  const position = useSharedValue(index)
  const stretch = useSharedValue(0)
  const buttonWidth = useSharedValue(0)
  const border = _.select(_.hairlineWidth, 0)
  const text = _.colorDesc
  const activeText = _.__colorPlain__
  const droppedText = _.select(text, activeText)

  const blockStyle = useAnimatedStyle(() => ({
    width: buttonWidth.value,
    backgroundColor: background.value,
    transform: [
      { translateX: position.value * buttonWidth.value },
      { scaleX: 1 + stretch.value }
    ] as const
  }))

  // COLLECTION_STATUS 长度恒定, 循环内调用 hooks 的调用顺序稳定, 故可安全使用
  const buttonStyles = COLLECTION_STATUS.map((_, i) => {
    const ink = i === colors.length - 1 ? droppedText : activeText
    return useAnimatedStyle(() => {
      const coverage = Math.max(0, Math.min(1, (0.75 - Math.abs(position.value - i)) * 2))
      return { color: interpolateColor(coverage, [0, 1], [text, ink]) }
    })
  })

  const select = useStableFn((next: number, pressed: boolean) => {
    const previous = selected.current.index
    const target = colors[next] || 'transparent'
    if (previous === next && selected.current.tint === target) return
    selected.current = { index: next, tint: target }
    if (!pressed || previous === -1 || isAnimationDisabled()) {
      position.value = next
      background.value = target
      stretch.value = 0
      return
    }

    const far = Math.abs(next - previous) > 1
    position.value = withSpring(next, far ? SPRING_CONFIG.far : SPRING_CONFIG.near)
    background.value = withTiming(target, { duration: far ? 240 : 180 })
    stretch.value = withSequence(
      withTiming(far ? 0.1 : 0.06, { duration: far ? 100 : 75 }),
      withTiming(0, { duration: far ? 200 : 155 })
    )
  })

  useLayoutEffect(() => {
    select(index, false)
  }, [index, select, tint])

  const handleContainerLayout = useStableFn((event: LayoutChangeEvent) => {
    buttonWidth.value = (event.nativeEvent.layout.width - 2 * border) / COLLECTION_STATUS.length
  })
  const handleButtonPress = useStableFn((next: number) => select(next, true))

  return { blockStyle, buttonStyles, handleContainerLayout, handleButtonPress }
}
