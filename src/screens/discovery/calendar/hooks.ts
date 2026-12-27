/*
 * @Author: czy0729
 * @Date: 2024-11-17 01:09:23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:50:00
 *
 * 每日放送页面逻辑
 */
import { useRef } from 'react'
import { useInitStore } from '@stores'
import { usePageLifecycle, useStableFn } from '@utils/hooks'
import store from './store'

import type { ListViewInstance, ScrollToOffset } from '@components'
import type { NavigationProps } from '@types'
import type { Ctx } from './types'

/** 每日放送页面逻辑 */
export function useCalendarPage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  const { id, $ } = context

  /** ListView.ref */
  const scrollViewRef = useRef<ListViewInstance>(null)

  /** 未挂载的单日页在首次布局后定位 */
  const pendingScroll = useRef<Parameters<ScrollToOffset>[0] | null>(null)
  const handleForwardRef = useStableFn((ref: ListViewInstance) => {
    scrollViewRef.current = ref
    if (!ref) pendingScroll.current = null
  })

  const handleScrollToOffset = useStableFn((params: Parameters<ScrollToOffset>[0]) => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToOffset?.(params)
    } else {
      pendingScroll.current = params
    }
  })

  const handleContentSizeChange = useStableFn(() => {
    if (!pendingScroll.current || !scrollViewRef.current) return
    scrollViewRef.current.scrollToOffset?.(pendingScroll.current)
    pendingScroll.current = null
  })

  usePageLifecycle(
    {
      onEnterComplete() {
        $.init()
      },
      onLeaveComplete() {
        $.unmount()
      }
    },
    id
  )

  return {
    ...context,

    /** 收集长列表的 ref */
    handleForwardRef,

    /** 单日页布局完成后执行待定定位 */
    handleContentSizeChange,

    /** 滚动到 */
    handleScrollToOffset
  }
}
