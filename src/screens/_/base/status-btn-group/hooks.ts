/*
 * @Author: czy0729
 * @Date: 2024-05-08 21:07:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 11:00:00
 */
import { useLayoutEffect, useRef } from 'react'
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming
} from 'react-native-reanimated'
import { _ } from '@stores'
import useStableFn from '@utils/hooks/useStableFn'
import { COLLECTION_STATUS } from '@constants'
import { SPRING_CONFIG } from './ds'

import type { LayoutChangeEvent } from 'react-native'
import type { Props } from './types'

export function useStatusBtnGroup(value: Props['value']) {
  const { length } = COLLECTION_STATUS
  const colors = [
    _.colorMain,
    _.colorWarning,
    _.colorPrimary,
    _.colorWait,
    _.select(_.colorBg, 'rgb(96, 96, 96)')
  ] as const

  const index = COLLECTION_STATUS.findIndex(item => item.value === value)
  const selected = useRef(index)
  const activeIndex = useSharedValue(index)
  const position = useSharedValue(index)
  const buttonWidth = useSharedValue(0)

  const blockStyle = useAnimatedStyle(() => ({
    width: buttonWidth.value,
    backgroundColor: colors[activeIndex.value] || 'transparent',
    transform: [{ translateX: position.value * buttonWidth.value }]
  }))

  // COLLECTION_STATUS 长度恒定, 循环内调用 hooks 的调用顺序稳定, 故可安全使用
  const buttonColors = Array.from({ length }, (_, i) => useSharedValue(i === index ? 1 : 0))
  const buttonStyles = buttonColors.map(color =>
    useAnimatedStyle(() => ({
      color: interpolateColor(color.value, [0, 1], ['#000', '#fff'])
    }))
  )

  const select = useStableFn((next: number, pressed: boolean) => {
    if (selected.current === next) return
    const slide = pressed && selected.current !== -1
    selected.current = next
    activeIndex.value = next
    position.value = slide ? withSpring(next, SPRING_CONFIG) : next
    buttonColors.forEach((color, i) => {
      const target = i === next ? 1 : 0
      color.value = pressed ? withTiming(target, { duration: 120 }) : target
    })
  })

  useLayoutEffect(() => {
    select(index, false)
  }, [index, select])

  const handleContainerLayout = useStableFn((event: LayoutChangeEvent) => {
    buttonWidth.value = event.nativeEvent.layout.width / length
  })
  const handleButtonPress = useStableFn((next: number) => select(next, true))

  return { blockStyle, buttonStyles, handleContainerLayout, handleButtonPress }
}
