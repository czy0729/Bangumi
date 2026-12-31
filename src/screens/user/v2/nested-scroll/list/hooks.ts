/*
 * @Author: czy0729
 * @Date: 2026-12-31 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 *
 * 分类列表重挂载时恢复内层偏移
 */
import { createContext, useContext, useRef, useState } from 'react'
import { uiStore, useStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { getRestoreOffset } from './utils'

import type { LayoutChangeEvent } from 'react-native'
import type { ScrollEvent } from '@types'
import type { ListProps } from '../../component/collection-list/types'
import type { Ctx } from '../../types'

export const OffsetsContext = createContext<Map<number, number>>(null)

export function useNestedList({ page, forwardRef }: Pick<ListProps, 'page' | 'forwardRef'>) {
  const { $ } = useStore<Ctx>()
  const offsets = useContext(OffsetsContext)
  const [contentOffset] = useState(() => ({ x: 0, y: offsets.get(page) ?? 0 }))
  const pending = useRef(contentOffset.y)
  const viewport = useRef(0)
  const content = useRef(0)
  const restore = useStableFn(() => {
    const offset = getRestoreOffset(pending.current, viewport.current, content.current)
    if (offset === undefined) return
    if (offset === pending.current) pending.current = 0
    $.scrollToOffset[page]?.({ offset, animated: false })
  })
  const onLayout = useStableFn((event: LayoutChangeEvent) => {
    viewport.current = event.nativeEvent.layout.height
    restore()
  })
  const onContentSizeChange = useStableFn((_width: number, height: number) => {
    content.current = height
    restore()
  })
  const connect = useStableFn((ref: Parameters<ListProps['forwardRef']>[0]) => {
    if (!ref) return forwardRef(null, page)
    forwardRef(
      {
        scrollToIndex: ref.scrollToIndex,
        scrollToOffset: params => {
          if (params.offset === 0) {
            pending.current = 0
            offsets.delete(page)
          }
          ref.scrollToOffset?.(params)
        }
      },
      page
    )
  })
  const onScroll = useStableFn((event: ScrollEvent) => {
    if ($.state.page !== page) return
    const y = Math.max(0, event.nativeEvent.contentOffset.y)
    if (y >= pending.current) pending.current = 0
    offsets.set(page, y)
    $.updateVisibleBottom(event)
  })
  const onScrollBeginDrag = useStableFn(() => {
    pending.current = 0
    if ($.state.page === page) uiStore.closeAll()
  })

  return {
    contentOffset,
    forwardRef: connect,
    onLayout,
    onContentSizeChange,
    onScroll,
    onScrollBeginDrag
  }
}
