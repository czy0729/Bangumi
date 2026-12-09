/*
 * @Author: czy0729
 * @Date: 2026-08-08 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-08 00:00:00
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { autorun } from 'mobx'
import { isInViewVisible } from './utils'
import { preDistance } from './ds'

import type { LayoutChangeEvent } from 'react-native'
import type { UseInViewOptions } from './types'

/** InView 懒渲染: 测量 y、判定提前渲染区域, 只在越线时触发一次展示 */
export function useInView({ y, onLayout, state, enabled = true }: UseInViewOptions) {
  const hasY = typeof y === 'number'
  const targetY = y === 0 ? 1 : y
  const [currentY, setCurrentY] = useState<number | undefined>(hasY ? targetY : undefined)
  const [shown, setShown] = useState(
    enabled && hasY && isInViewVisible(state?.visibleBottom, targetY, preDistance)
  )

  // 通过 ref 读取最新的 onLayout, 保证 handleLayout 引用稳定, 避免不必要的重渲染
  const onLayoutRef = useRef(onLayout)
  useEffect(() => {
    onLayoutRef.current = onLayout
  }, [onLayout])

  // 无 y 时测量自身相对于父容器的坐标, 同时透传外部 onLayout
  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    onLayoutRef.current?.(event)
    setCurrentY(event.nativeEvent.layout.y)
  }, [])

  // 不在 render 里订阅 visibleBottom; 滚动只跑 autorun 回调, 不触发 React render
  useEffect(() => {
    if (!enabled || shown) return

    const target = hasY ? targetY : currentY
    if (typeof target !== 'number') return

    return autorun(() => {
      if (isInViewVisible(state?.visibleBottom, target, preDistance)) setShown(true)
    })
  }, [currentY, enabled, hasY, shown, state, targetY])

  return {
    shown,
    currentY,
    handleLayout,
    hasY,
    targetY
  }
}
