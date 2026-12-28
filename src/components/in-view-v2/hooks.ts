/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 单次激活，未传坐标时按布局测量更新等待位置
 */
import { useLayoutEffect, useRef, useState } from 'react'
import useStableFn from '@utils/hooks/useStableFn'
import { isInViewVisible } from '../in-view/utils'
import { waitForY } from './queue'

import type { LayoutChangeEvent } from 'react-native'
import type { DeferredProps } from './types'

export function useInView({
  viewport,
  y,
  log,
  onLayout
}: Pick<DeferredProps, 'viewport' | 'y' | 'log' | 'onLayout'>) {
  const hasY = Number.isFinite(y)
  const target = hasY ? (y === 0 ? 1 : y) : undefined
  const [shown, setShown] = useState(() => hasY && isInViewVisible(viewport.visibleBottom, target))
  const [logY, setLogY] = useState<number>()
  const measured = useRef<number>(undefined)
  const cancel = useRef<() => void>(undefined)

  useLayoutEffect(() => {
    if (shown) return
    if (hasY) measured.current = undefined
    const position = hasY ? target : measured.current
    if (position !== undefined) cancel.current = waitForY(viewport, position, () => setShown(true))

    return () => {
      cancel.current?.()
      cancel.current = undefined
    }
  }, [hasY, shown, target, viewport])

  const handleLayout = useStableFn((event: LayoutChangeEvent) => {
    const position = event.nativeEvent.layout.y
    if (!hasY && Number.isFinite(position)) {
      if (log) setLogY(position)
      if (!shown && measured.current !== position) {
        measured.current = position
        cancel.current?.()
        cancel.current = waitForY(viewport, position, () => setShown(true))
      }
    }
    onLayout?.(event)
  })

  return { shown, hasY, logY, handleLayout: hasY ? onLayout : handleLayout }
}
