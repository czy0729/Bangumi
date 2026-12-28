/*
 * @Author: czy0729
 * @Date: 2026-12-28 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * 分类列表的原生滚动监听与位置恢复
 */
import {
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useScrollViewOffset,
  useSharedValue
} from 'react-native-reanimated'
import { useStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { getTargetOffset } from '../utils'

import type { ListViewScrollMethods } from '@components'
import type { ScrollEvent, ScrollViewInstance } from '@types'
import type { Ctx } from '../../types'
import type { ScrollLayout } from '../types'

export function useSceneScroll(page: number, layout: ScrollLayout, initialY: number) {
  const { $ } = useStore<Ctx>()
  const { active, headerY, preview, offsets, viewport, range, drag } = layout
  const scrollRef = useAnimatedRef<ScrollViewInstance>()
  const initialOffset = useSharedValue(initialY)
  const y = useScrollViewOffset(scrollRef, initialOffset)
  const contentHeight = useSharedValue(0)
  const saved = useSharedValue(initialY)

  const onConnect = useStableFn((ref: ListViewScrollMethods | null) => {
    const scroll = ref?.getInnerRef?.()?.getNativeScrollRef()
    if (scroll) scrollRef(scroll)
  })
  const onContentSizeChange = useStableFn((_width: number, height: number) => {
    contentHeight.value = height
  })
  const onScroll = useStableFn((event: ScrollEvent) => {
    offsets.current[page] = Math.max(0, event.nativeEvent.contentOffset.y)
    if ($.state.page !== page) return
    $.updateVisibleBottom(event)
  })

  useAnimatedReaction(
    () => (active.value === page ? drag.target.value : -1),
    target => {
      if (target >= 0 && contentHeight.value > viewport && viewport > 0) {
        scrollTo(scrollRef, 0, Math.min(target, contentHeight.value - viewport), false)
      }
    }
  )

  useAnimatedReaction(
    () => ({
      current: active.value === page,
      preview: preview.value,
      ready: viewport > 0 && contentHeight.value >= viewport + range - 1,
      range,
      y: y.value
    }),
    (next, prev) => {
      if (!next.ready) return
      if (next.current) {
        drag.limit.value = Math.max(0, contentHeight.value - viewport)
        drag.position.value = Math.max(0, next.y)
      }
      const entering = next.current && !prev?.current
      const preparing = !next.current && next.preview !== prev?.preview && next.preview.includes(page)
      if (!prev?.ready || entering || preparing || prev.range !== range) {
        const target = getTargetOffset(
          headerY.value,
          range,
          saved.value,
          contentHeight.value - viewport
        )
        if (next.y !== target) scrollTo(scrollRef, 0, target, false)
        if (next.current) {
          drag.position.value = target
          saved.value = target
          headerY.value = Math.min(range, target)
        }
        return
      }
      if (next.current && next.y !== prev.y) {
        saved.value = Math.max(0, next.y)
        headerY.value = Math.min(range, next.y)
      }
    }
  )

  return {
    /** 连接原生滚动视图 */
    onConnect,

    /** 内容高度变化回调 */
    onContentSizeChange,

    /** 滚动位置回调 */
    onScroll
  }
}
