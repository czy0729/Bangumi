/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { createContext, useContext, useLayoutEffect, useRef } from 'react'
import { useWindowDimensions } from 'react-native'
import { useStableFn } from '@utils/hooks'
import { measureOverlayAnchor } from '@utils/ui/anchor'

import type { View } from 'react-native'

export const TabTopContext = createContext<number | null>(null)
export const SetTabTopContext = createContext<((top: number) => void) | null>(null)

export function useTabAnchor() {
  const ref = useRef<View>(null)
  const setTop = useContext(SetTabTopContext)
  const { width, height } = useWindowDimensions()
  const onLayout = useStableFn(() => {
    const view = ref.current
    if (!view || !setTop) return
    measureOverlayAnchor(view, ({ y }) => {
      if (ref.current === view && y > 0) setTop(y)
    })
  })
  useLayoutEffect(() => {
    onLayout()
  }, [width, height, onLayout])
  return { ref, onLayout }
}

export const MainNavigationContext = createContext(false)
export const MotionContext = createContext(false)
export const ToolbarContext = createContext(false)
export const CategoryContext = createContext(false)

export function useMainNavigation() {
  return useContext(MainNavigationContext)
}
