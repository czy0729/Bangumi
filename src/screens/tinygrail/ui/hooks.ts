/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:49:13
 *
 * 小圣杯 UI 共享 hooks
 */
import { useEffect, useRef } from 'react'
import { useStableFn } from '@utils/hooks'

import type { ScrollViewInstance } from '@types'
import type { LayoutChangeEvent } from 'react-native'

/** 横向分区导航滚动定位 */
export function useReveal<T extends string>(current: T) {
  const scroll = useRef<ScrollViewInstance>(null)
  const viewport = useRef(0)
  const centers = useRef(new Map<T, number>())
  const reveal = useStableFn((animated: boolean) => {
    const center = centers.current.get(current)
    if (center == null || !viewport.current) return
    scroll.current?.scrollTo({ x: Math.max(0, center - viewport.current / 2), animated })
  })
  useEffect(() => {
    reveal(true)
  }, [current, reveal])

  /** 记录滚动容器宽度并重新对齐当前项 */
  const onViewportLayout = useStableFn((event: LayoutChangeEvent) => {
    viewport.current = event.nativeEvent.layout.width
    reveal(false)
  })

  /** 记录分区位置，选中当前项时立即对齐 */
  const onItemLayout = useStableFn(
    (section: T, event: LayoutChangeEvent, selected: boolean) => {
      const { x, width } = event.nativeEvent.layout
      centers.current.set(section, x + width / 2)
      if (selected) reveal(false)
    }
  )

  return { scroll, onViewportLayout, onItemLayout }
}
