/*
 * @Author: czy0729
 * @Date: 2026-12-13 05:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 05:15:00
 *
 * 评分的点击、滑动预览与提交
 */
import { useLayoutEffect, useRef, useState } from 'react'
import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { feedback, isAnimationDisabled, timing } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import { FROZEN_FN } from '@constants'
import { DRAG_THRESHOLD, FEEDBACK_INTERVAL, ITEMS } from './ds'
import { getDragScore, getTapScore } from './utils'

import type { AccessibilityActionEvent, GestureResponderEvent } from 'react-native'
import type { Options, Touch } from './types'

export function useStarGroup({ value = 0, onChange = FROZEN_FN }: Options) {
  const [current, setCurrent] = useState(value)
  const committed = useRef(value)
  const touch = useRef<Touch | null>(null)
  const fill = useSharedValue(value)
  const landing = useSharedValue(0)
  const progress = useSharedValue(1)
  const press = useSharedValue(0)
  const scoreStyle = useAnimatedStyle(() => {
    const reveal = Math.min(1, progress.value * 1.6)
    return { opacity: 0.5 + 0.5 * reveal }
  })

  const reset = useStableFn(() => {
    touch.current = null
    setCurrent(committed.current)
    fill.value = committed.current
    landing.value = 0
    press.value = 0
    progress.value = 1
  })

  useLayoutEffect(() => {
    // 父级原样回写已提交分数时保留手动动效。
    if (value === committed.current) return
    committed.current = value
    reset()
  }, [value, reset])

  const commit = useStableFn((next: number) => {
    const preview = touch.current?.preview
    touch.current = null
    committed.current = next
    if (isAnimationDisabled()) {
      reset()
    } else {
      setCurrent(next)
      if (preview !== next) fill.value = timing(next, { duration: 180 })
      landing.value = Math.ceil(next / 2)
      press.value = timing(0, { duration: 90 })
      progress.value = 0
      progress.value = timing(1, { duration: 260 })
    }
    onChange(next)
  })
  const clear = useStableFn(() => commit(0))

  const handleGrant = useStableFn(({ nativeEvent }: GestureResponderEvent) => {
    const { locationX: x, locationY: y, timestamp } = nativeEvent
    touch.current = { x, y, feedbackAt: timestamp }
    if (!isAnimationDisabled()) {
      landing.value = Math.ceil(getDragScore(x) / 2)
      progress.value = 1
      press.value = timing(1, { duration: 70 })
    }
  })
  const track = ({ nativeEvent }: GestureResponderEvent, release: boolean) => {
    const start = touch.current
    if (!start) return
    const { locationX: x, locationY: y, timestamp } = nativeEvent
    if (start.preview === undefined) {
      const dx = Math.abs(x - start.x)
      const dy = Math.abs(y - start.y)
      if (dy >= DRAG_THRESHOLD && dy > dx) return reset()
      if (dx < DRAG_THRESHOLD) {
        if (release) commit(getTapScore(committed.current, start.x))
        return
      }
      landing.value = 0
      press.value = 0
      progress.value = 1
    }

    const next = getDragScore(x)
    if (release) return commit(next)
    if (next === start.preview) return
    start.preview = next
    setCurrent(next)
    fill.value = isAnimationDisabled() ? next : timing(next, { duration: 64 })
    if (next % 2 === 0 && timestamp - start.feedbackAt >= FEEDBACK_INTERVAL) {
      start.feedbackAt = timestamp
      feedback(true)
    }
  }
  const handleMove = useStableFn((event: GestureResponderEvent) => track(event, false))
  const handleRelease = useStableFn((event: GestureResponderEvent) => track(event, true))
  const handleAction = useStableFn(({ nativeEvent }: AccessibilityActionEvent) => {
    const { actionName } = nativeEvent
    const score = committed.current
    if (actionName === 'increment' && score < ITEMS.length * 2) commit(score + 1)
    if (actionName === 'decrement' && score > 0) commit(score - 1)
  })

  return {
    /** 显示分数，含滑动预览 */
    current,

    /** 连续填充分数 */
    fill,

    /** 落点星 */
    landing,
    press,

    /** 手动切换进度 */
    progress,

    /** 分数和评级的淡入样式 */
    scoreStyle,

    /** 清除评分 */
    clear,

    /** 记录触摸起点 */
    handleGrant,

    /** 滑动预览 */
    handleMove,

    /** 松手提交 */
    handleRelease,

    /** 取消预览 */
    reset,

    /** 无障碍增减评分 */
    handleAction
  }
}

export default useStarGroup
