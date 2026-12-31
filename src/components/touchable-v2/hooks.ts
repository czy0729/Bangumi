/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 实例级点击间隔、滚动保护与触摸位移拦截
 */
import { useRef } from 'react'
import { uiStore } from '@stores'
import useStableFn from '@utils/hooks/useStableFn'
import { CLICK_LOCK_MS } from '../touchable/ds'
import { TOUCH_MOVE_THRESHOLD } from './ds'

import type { GestureResponderEvent } from 'react-native'
import type { Props } from '../touchable/types'

type Point = {
  x: number
  y: number
}

function getPoint(event: GestureResponderEvent): Point | undefined {
  const { pageX, pageY } = event.nativeEvent
  if (typeof pageX !== 'number' || typeof pageY !== 'number') return undefined

  return {
    x: pageX,
    y: pageY
  }
}

function isExceeded(origin: Point | undefined, point: Point | undefined) {
  if (!origin || !point) return false

  return Math.hypot(point.x - origin.x, point.y - origin.y) > TOUCH_MOVE_THRESHOLD
}

export function usePress(
  onPress: Props['onPress'],
  delay: boolean,
  onPressIn?: Props['onPressIn'],
  onPressOut?: Props['onPressOut']
) {
  const nextPressAt = useRef(0)
  const originRef = useRef<Point | undefined>(undefined)
  const cancelledRef = useRef(false)

  const resetGesture = useStableFn(() => {
    originRef.current = undefined
    cancelledRef.current = false
  })

  const handleTouchStart = useStableFn((event: GestureResponderEvent) => {
    if ((event.nativeEvent.touches?.length ?? 0) > 1) return
    originRef.current = getPoint(event)
    cancelledRef.current = false
  })

  const handleTouchMove = useStableFn((event: GestureResponderEvent) => {
    if (!originRef.current || cancelledRef.current) return
    if (isExceeded(originRef.current, getPoint(event))) cancelledRef.current = true
  })

  const handlePressIn = useStableFn((event: GestureResponderEvent) => {
    if (onPress && !originRef.current) {
      originRef.current = getPoint(event)
      cancelledRef.current = false
    }

    onPressIn?.(event)
  })

  const handlePressOut = useStableFn((event: GestureResponderEvent) => {
    if (onPress) {
      // Pressability 在抬手时先回调 onPressOut 再同步回调 onPress，延后到微任务清理本次手势
      Promise.resolve().then(resetGesture)
    }

    onPressOut?.(event)
  })

  const handlePress = useStableFn((event: GestureResponderEvent) => {
    const cancelled = cancelledRef.current || isExceeded(originRef.current, getPoint(event))
    resetGesture()
    if (!onPress || uiStore.isScrolling || cancelled) return

    if (delay) {
      const now = performance.now()
      if (now < nextPressAt.current) return
      nextPressAt.current = now + CLICK_LOCK_MS
    }

    // React 18 在微任务执行前可能已回收触摸事件。
    const { pageX, pageY } = event.nativeEvent
    Promise.resolve().then(() => onPress({ pageX, pageY }))
  })

  return {
    /** 点击事件 */
    handlePress: onPress ? handlePress : undefined,

    /** 按下记录起点 */
    handlePressIn: onPress ? handlePressIn : onPressIn,

    /** 抬手延后清理手势 */
    handlePressOut: onPress ? handlePressOut : onPressOut,

    /** 触摸开始初始化手势 */
    handleTouchStart: onPress ? handleTouchStart : undefined,

    /** 触摸移动取消点击 */
    handleTouchMove: onPress ? handleTouchMove : undefined
  }
}
