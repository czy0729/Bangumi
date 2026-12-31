/*
 * @Author: czy0729
 * @Date: 2023-12-27 15:45:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 *
 * Android 原生头部滚动与吸顶状态
 */
import { useImperativeHandle, useRef, useState } from 'react'
import { UIManager } from 'react-native'
import {
  useAnimatedReaction,
  useDerivedValue,
  useEvent,
  useSharedValue
} from 'react-native-reanimated'
import { useStableFn } from '@utils/hooks'
import { scheduleOnRN } from '@utils/worklets'
import { getCollapseProgress } from '../utils'

import type { LayoutChangeEvent } from 'react-native'
import type { NestedScrollEvent } from '@sdcx/nested-scroll'
import type { HeaderRef } from '../nested-scroll-parallax-header/types'

export function useAnimateScrollView(stickyHeight: number, headerRef?: HeaderRef) {
  const tag = useRef(0)
  const [fixed, setFixed] = useState(false)
  const scroll = useSharedValue(0)
  const height = useSharedValue(0)
  const onLayout = useStableFn(({ nativeEvent }: LayoutChangeEvent) => {
    if ('target' in nativeEvent && typeof nativeEvent.target === 'number') {
      tag.current = nativeEvent.target
    }
    height.value = nativeEvent.layout.height
  })
  const onScroll = useEvent<NestedScrollEvent>(
    event => {
      'worklet'
      scroll.value = (event as unknown as { contentOffset: { y: number } }).contentOffset.y
    },
    ['onScroll']
  )
  const progress = useDerivedValue(() =>
    getCollapseProgress(scroll.value, height.value, stickyHeight)
  )
  useAnimatedReaction(
    () => progress.value === 1,
    (next, previous) => {
      if (next !== (previous ?? false)) scheduleOnRN(setFixed, next)
    }
  )
  useImperativeHandle(
    headerRef,
    () => (collapsed: boolean) => {
      const config = UIManager.getViewManagerConfig('NestedScrollViewHeader') as
        | { Commands?: { setCollapsed?: number } }
        | null
        | undefined
      const command = config?.Commands?.setCollapsed
      if (tag.current && command != null) {
        UIManager.dispatchViewManagerCommand(tag.current, command, [collapsed])
      }
    },
    []
  )

  return { scroll, progress, fixed, onLayout, onScroll }
}
