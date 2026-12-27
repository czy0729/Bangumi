/*
 * @Author: czy0729
 * @Date: 2026-12-27 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 树图拖拽、回弹与隐藏
 */
import { Gesture } from 'react-native-gesture-handler'
import { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated'
import { feedback } from '@utils'
import { scheduleOnRN } from '@utils/worklets'
import { dragState, DRAG_START } from './utils'

import type { TileProps } from './types'

const SPRING = { damping: 22, stiffness: 260, overshootClamping: true }

export function useTileDrag({ tile, onHide, hint, upperHalf }: TileProps) {
  const { id, width, height, others } = tile
  const startX = useSharedValue(0)
  const startY = useSharedValue(0)
  const anchorX = useSharedValue(0)
  const anchorY = useSharedValue(0)
  const dx = useSharedValue(0)
  const dy = useSharedValue(0)
  const exit = useSharedValue(0)
  const dragging = useSharedValue(false)
  const hiding = useSharedValue(false)

  const gesture = Gesture.Pan()
    .enabled(!others)
    .maxPointers(1)
    .minDistance(DRAG_START)
    .onBegin(event => {
      if (hiding.value) return
      startX.value = event.absoluteX
      startY.value = event.absoluteY
      anchorX.value = event.x - width / 2
      anchorY.value = event.y - height / 2
    })
    .onStart(() => {
      if (hiding.value) return
      dragging.value = true
    })
    .onUpdate(event => {
      if (!dragging.value) return
      dx.value = event.absoluteX - startX.value
      dy.value = event.absoluteY - startY.value
      if (hint.value === 'done' || hint.value === 'doneTop' || hint.value === 'doneBottom') return
      const armed = dragState(dx.value, dy.value).armed
      if (armed && hint.value === 'ready') {
        hint.value = upperHalf ? 'bottom' : 'top'
        scheduleOnRN(feedback, true)
      } else if (!armed && hint.value !== 'ready') {
        hint.value = hint.value === 'bottom' ? 'doneBottom' : 'doneTop'
      }
    })
    .onFinalize((event, success) => {
      if (!dragging.value) return
      dragging.value = false
      const x = event.absoluteX - startX.value
      const y = event.absoluteY - startY.value
      const hide = success && dragState(x, y).armed
      if (hide || hint.value !== 'ready') {
        if (hint.value === 'top' || hint.value === 'doneTop') hint.value = 'doneTop'
        else if (hint.value === 'bottom' || hint.value === 'doneBottom') hint.value = 'doneBottom'
        else hint.value = 'done'
      }
      if (hide) {
        hiding.value = true
        dx.value = x
        dy.value = y
        exit.value = withTiming(1, { duration: 150 }, finished => {
          if (finished) scheduleOnRN(onHide, id)
        })
      } else {
        dx.value = withSpring(0, SPRING)
        dy.value = withSpring(0, SPRING)
      }
    })

  const dragStyle = useAnimatedStyle(() => {
    const state = dragState(dx.value, dy.value)
    const scale = state.scale * (1 - exit.value)
    // 缩放中心跟随初始触点。
    return {
      zIndex: dragging.value || hiding.value || dx.value || dy.value ? 1 : 0,
      opacity: state.opacity * (1 - exit.value),
      transform: [
        { translateX: dx.value + anchorX.value * (1 - scale) },
        { translateY: dy.value + anchorY.value * (1 - scale) },
        { scale }
      ] as const
    }
  })

  return { gesture, dragStyle }
}
