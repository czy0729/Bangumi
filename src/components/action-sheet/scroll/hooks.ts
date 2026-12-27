/*
 * @Author: czy0729
 * @Date: 2026-12-28 02:12:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 02:12:00
 *
 * 把手拖动与列表滚动交接
 */
import { useMemo } from 'react'
import { Gesture } from 'react-native-gesture-handler'
import { cancelAnimation, scrollTo, useSharedValue, withSpring } from 'react-native-reanimated'
import { feedback, isAnimationDisabled, scheduleOnRN } from '@utils'
import { CLOSE_RATIO, SPRING } from '../ds'
import { getHandleOffset, getSheetOffset, shouldCloseOnDragEnd } from '../utils'

import type { AnimatedRef, SharedValue } from 'react-native-reanimated'
import type { ScrollViewInstance } from '@types'
import type { SheetMotion } from '../types'

export function useSheetPan(
  { position, session, height, dismiss }: SheetMotion,
  scrollY?: SharedValue<number>,
  scrollRef?: AnimatedRef<ScrollViewInstance>
) {
  const disabled = isAnimationDisabled()
  const active = useSharedValue(0)
  const start = useSharedValue(0)
  const lastY = useSharedValue(0)
  const lastScroll = useSharedValue(0)
  const notified = useSharedValue(false)
  const locked = useSharedValue(false)

  const gesture = useMemo(() => {
    const pan = Gesture.Pan()
      .activeOffsetY([-8, 8])
      .failOffsetX([-10, 10])
      .onStart(event => {
        'worklet'
        if (session.value <= 0) return
        active.value = session.value
        notified.value = false
        lastY.value = event.translationY
        lastScroll.value = scrollY?.value ?? 0
        locked.value = false
        if (lastScroll.value > 0) return
        cancelAnimation(position)
        start.value = position.value * height
        locked.value = !!scrollY && start.value !== 0
      })
      .onUpdate(event => {
        'worklet'
        if (!active.value || session.value !== active.value) return
        const delta = event.translationY - lastY.value
        const current = position.value * height
        let next: number
        if (scrollY) {
          lastY.value = event.translationY
          // 仅交接帧扣除列表回顶前消耗的距离。
          const scroll = lastScroll.value
          lastScroll.value = Math.max(0, scrollY.value)
          if (!locked.value) {
            if (lastScroll.value > 0 || delta <= scroll) return
            cancelAnimation(position)
            start.value = current
          }
          next = getSheetOffset(current, delta, locked.value ? 0 : scroll, height)
          if (locked.value && next === 0 && scrollRef) {
            const remaining = Math.max(0, -delta - current)
            scrollTo(scrollRef, 0, remaining, false)
            lastScroll.value = remaining
          }
          locked.value = next > 0
        } else {
          next = getHandleOffset(start.value + delta, height)
        }

        if (next !== current) position.value = next / height
        if (!notified.value && next - Math.max(0, start.value) >= height * CLOSE_RATIO) {
          notified.value = true
          scheduleOnRN(feedback, true)
        }
      })
      .onFinalize((event, success) => {
        'worklet'
        const id = active.value
        active.value = 0
        if (scrollY && !locked.value) return
        locked.value = false
        if (!id || session.value !== id) return
        const distance = position.value * height - Math.max(0, start.value)
        if (shouldCloseOnDragEnd(distance, event.velocityY, height, success)) {
          session.value = -id
          scheduleOnRN(dismiss, id, event.velocityY)
        } else if (position.value !== 0) {
          position.value = disabled ? 0 : withSpring(0, SPRING)
        }
      })

    return scrollY ? Gesture.Simultaneous(Gesture.Native(), pan) : pan
  }, [
    active,
    disabled,
    dismiss,
    height,
    lastScroll,
    lastY,
    locked,
    notified,
    position,
    scrollRef,
    scrollY,
    session,
    start
  ])

  return { gesture, locked }
}
