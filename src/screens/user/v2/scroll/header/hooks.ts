/*
 * @Author: czy0729
 * @Date: 2026-12-28 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * 头部控件纵向拖动、下拉缩放与吸顶过渡
 */
import { useMemo, useState } from 'react'
import { Gesture } from 'react-native-gesture-handler'
import {
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDecay
} from 'react-native-reanimated'
import { _, uiStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { scheduleOnRN } from '@utils/worklets'
import { getHeaderMotion } from '../utils'

import type { ScrollLayout } from '../types'

export function useHeaderMotion({ headerY, range, expanded, drag }: ScrollLayout) {
  const [fixed, setFixed] = useState(false)
  const opacity = _.select(0.1, 0.2)
  const start = useSharedValue(0)
  const closeAll = useStableFn(() => uiStore.closeAll())
  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetY([-8, 8])
        .failOffsetX([-10, 10])
        .onStart(() => {
          'worklet'
          scheduleOnRN(closeAll)
          start.value = drag.position.value
          drag.target.value = start.value
        })
        .onUpdate(event => {
          'worklet'
          const next = start.value - event.translationY
          drag.target.value = Math.max(0, Math.min(drag.limit.value, next))
        })
        .onEnd((event, success) => {
          'worklet'
          if (!success || drag.limit.value <= 0) return
          drag.target.value = withDecay({
            velocity: -event.velocityY,
            clamp: [0, drag.limit.value]
          })
        }),
    [closeAll, drag, start]
  )
  const motion = useDerivedValue(() => getHeaderMotion(headerY.value, range, expanded))
  useAnimatedReaction(
    () => motion.value.progress >= 1,
    (next, previous) => {
      if (next !== previous) scheduleOnRN(setFixed, next)
    }
  )
  const container = useAnimatedStyle(() => ({
    transform: [{ translateY: motion.value.translateY }]
  }))
  const image = useAnimatedStyle(() => ({
    transform: [{ translateY: motion.value.imageY }, { scale: motion.value.scale }] as const
  }))
  const mask = useAnimatedStyle(() => ({
    opacity: opacity + (0.45 - opacity) * motion.value.progress
  }))
  const profile = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - motion.value.progress * 1.5)
  }))
  const title = useAnimatedStyle(() => ({
    opacity: Math.max(0, (motion.value.progress - 0.6) / 0.4)
  }))

  return {
    /** 头部已吸顶 */
    fixed,

    /** 头部容器动画样式 */
    container,

    /** 头图动画样式 */
    image,

    /** 遮罩动画样式 */
    mask,

    /** 用户信息动画样式 */
    profile,

    /** 标题动画样式 */
    title,

    /** 纵向拖动手势 */
    gesture
  }
}
