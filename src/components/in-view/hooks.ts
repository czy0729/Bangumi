/*
 * @Author: czy0729
 * @Date: 2026-08-08 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 00:46:34
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { autorun } from 'mobx'
import { isInViewVisible } from './utils'

import type { LayoutChangeEvent } from 'react-native'
import type { UseInViewOptions } from './types'

/** InView 懒渲染: 测量 y、判定提前渲染区域, 只在越线时触发一次展示 */
export function useInView({ y, onLayout, log, state, enabled = true }: UseInViewOptions) {
  const hasY = typeof y === 'number'
  const targetY = y === 0 ? 1 : y
  const [shown, setShown] = useState(
    enabled && hasY && isInViewVisible(state?.visibleBottom, targetY)
  )

  // 测量值只参与判定, 用 ref 承接; 调试覆盖层要显示时才写 state, 避免 onLayout 引起重渲染
  const currentYRef = useRef<number | undefined>(hasY ? targetY : undefined)
  const [logY, setLogY] = useState<number | undefined>(currentYRef.current)
  const logRef = useRef(log)
  logRef.current = log

  const stateRef = useRef(state)
  stateRef.current = state

  // 通过 ref 读取最新的 onLayout, 保证 handleLayout 引用稳定, 避免不必要的重渲染
  const onLayoutRef = useRef(onLayout)
  useEffect(() => {
    onLayoutRef.current = onLayout
  }, [onLayout])

  // 无 y 时测量自身相对于父容器的坐标, 同时透传外部 onLayout
  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    onLayoutRef.current?.(event)

    const measuredY = event.nativeEvent.layout.y
    currentYRef.current = measuredY
    if (logRef.current) setLogY(measuredY)
    if (isInViewVisible(stateRef.current?.visibleBottom, measuredY)) setShown(true)
  }, [])

  // 不在 render 里订阅 visibleBottom; 滚动只跑 autorun 回调, 不触发 React render
  useEffect(() => {
    if (!enabled || shown) return

    let dispose = () => {}
    dispose = autorun(() => {
      // 必须先读 visibleBottom 建立订阅: 尚未测量到 y 时若提前 return, 之后滚动不会再触发判定
      const visibleBottom = state?.visibleBottom
      const target = hasY ? targetY : currentYRef.current
      if (typeof target === 'number' && isInViewVisible(visibleBottom, target)) {
        dispose()
        setShown(true)
      }
    })
    return dispose
  }, [enabled, hasY, shown, state, targetY])

  return {
    shown,
    currentY: logY,
    handleLayout,
    hasY,
    targetY
  }
}
