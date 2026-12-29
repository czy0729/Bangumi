/*
 * @Author: czy0729
 * @Date: 2023-11-08 00:47:23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 21:23:07
 */
import React, { forwardRef, memo, useCallback } from 'react'
import { ScrollView } from '../../scroll-view'
import PullMore from './pull-more'

import type { ScrollViewInstance } from '@types'
import type { ScrollTo } from '../../scroll-view'
import type { Props } from './types'

/** FlatList 每次渲染会新建一个空 stickyHeaderIndices, 复用它避免下层 observer 误重渲染 */
export const EMPTY_STICKY_HEADER_INDICES: number[] = []

/**
 * 横向滚动容器
 *  转发 ref 到内部原生 ScrollView:
 *  - FlatList 的 renderScrollComponent 会 cloneElement 注入自己的 scrollRef (scrollToIndex / 嵌套测量需要)
 *  - React 18 (Android) 不会把 ref 当普通 prop 透传, 必须 forwardRef 才能收到
 */
function ScrollViewHorizontal(
  {
    children,
    contentContainerStyle,
    forwardRef: userForwardRef,
    stickyHeaderIndices,
    onMore,
    ...other
  }: Props,
  ref: React.Ref<ScrollViewInstance>
) {
  /** 项目的 ScrollView 用自定义连接回调 (非 React ref) 暴露实例 */
  const connectRef = useCallback(
    (scrollTo: ScrollTo, scrollViewRef?: ScrollViewInstance) => {
      userForwardRef?.(scrollTo, scrollViewRef)
      if (!ref) return

      if (typeof ref === 'function') ref(scrollViewRef ?? null)
      else ref.current = scrollViewRef ?? null
    },
    [ref, userForwardRef]
  )

  const props = {
    contentContainerStyle,
    scrollEventThrottle: 16,
    animated: true,
    horizontal: true,
    ...other,
    stickyHeaderIndices: stickyHeaderIndices?.length
      ? stickyHeaderIndices
      : EMPTY_STICKY_HEADER_INDICES,
    forwardRef: connectRef,
    children
  }

  if (onMore) return <PullMore {...props} onMore={onMore} />
  return <ScrollView {...props} />
}

export default memo(forwardRef(ScrollViewHorizontal))
