/*
 * @Author: czy0729
 * @Date: 2026-12-28 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * iOS 头部尺寸与分类切换
 */
import { createContext, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useSharedValue } from 'react-native-reanimated'
import { _, uiStore, useStore } from '@stores'
import { useInsets, useStableFn } from '@utils/hooks'
import { H_HEADER, H_RADIUS_LINE, H_TABBAR, TABS } from '../ds'
import { getHeaderLayout, resizeHeader } from './utils'

import type { LayoutChangeEvent } from 'react-native'
import type { Ref } from '@types'
import type { Ctx } from '../types'
import type { ScrollLayout } from './types'

export const ScrollContext = createContext<ScrollLayout>(null)

export function useScrollLayout() {
  const { $ } = useStore<Ctx>()
  const { page, subjectType } = $.state
  const { list } = $
  const { headerHeight } = useInsets()
  const [viewport, setViewport] = useState(0)
  const active = useSharedValue(page)
  const headerY = useSharedValue(0)
  const preview = useSharedValue<number[]>([])
  const position = useSharedValue(0)
  const limit = useSharedValue(0)
  const target = useSharedValue(-1)
  const drag = useMemo(() => ({ position, limit, target }), [position, limit, target])
  // 条目类型或布局切换时重置偏移集合
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const offsets = useMemo<Ref<number[]>>(() => ({ current: [] }), [subjectType, list])
  const { expanded, range, spacer } = getHeaderLayout(
    _.parallaxImageHeight,
    Math.max(H_HEADER, headerHeight),
    H_RADIUS_LINE,
    H_TABBAR
  )
  const layout = useMemo(
    () => ({ expanded, range, spacer, viewport, active, headerY, preview, offsets, drag }),
    [expanded, range, spacer, viewport, active, headerY, preview, offsets, drag]
  )
  const navigationState = useMemo(() => ({ index: page, routes: TABS }), [page])

  const previousRange = useRef(range)
  useLayoutEffect(() => {
    if (previousRange.current !== range) {
      headerY.value = resizeHeader(headerY.value, previousRange.current, range)
      previousRange.current = range
    }
    $.collapseRange = range
    return () => {
      $.collapseRange = undefined
    }
  }, [$, headerY, range])

  useLayoutEffect(() => {
    target.value = -1
  }, [subjectType, list, target])

  const onLayout = useStableFn((event: LayoutChangeEvent) => {
    setViewport(event.nativeEvent.layout.height)
  })
  const onSwipeStart = useStableFn(() => {
    preview.value = [page - 1, page + 1]
    uiStore.closeAll()
  })
  const onIndexChange = useStableFn((index: number) => {
    if (index === $.state.page) return
    target.value = -1
    limit.value = 0
    active.value = index
    if (headerY.value < 0) headerY.value = 0
    $.onChange(index)
    uiStore.closeAll()
  })
  const prepareTab = useStableFn((key: string) => {
    preview.value = [TABS.findIndex(tab => tab.key === key)]
  })

  return {
    /** 共享滚动布局 */
    layout,

    /** TabView 导航状态 */
    navigationState,

    /** 视口布局回调 */
    onLayout,

    /** 滑动切换开始 */
    onSwipeStart,

    /** 分类切换 */
    onIndexChange,

    /** 点击标签前预同步目标分类 */
    prepareTab
  }
}
