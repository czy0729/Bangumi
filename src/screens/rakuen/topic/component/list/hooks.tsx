/*
 * @Author: czy0729
 * @Date: 2026-12-09 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:00:00
 *
 * 帖子列表专属 hooks
 */
import { useCallback } from 'react'
import { rakuenStore, useStore } from '@stores'
import { useFocusEffect } from '@utils/hooks'
import Item from '../item'

import type { HandleRenderItem, HandleViewableItemsChanged } from './types'
import type { Props as ItemProps } from '../item/types'
import type { Ctx } from '../../types'

/** 右侧进度条与「收起楼层」按钮 */
export function useFixedFloor() {
  const { $ } = useStore<Ctx>()

  /** 可见项变化时的处理逻辑 */
  const handleViewableItemsChanged = useCallback<HandleViewableItemsChanged>(
    ({ viewableItems }) => {
      if (!rakuenStore.setting.showFixedToggleFloorBtn || !viewableItems?.length) return

      // 取第一个最靠前的 item
      const firstItem = viewableItems[0]
      const id = String((firstItem?.item as { id?: unknown } | undefined)?.id || '')
      $.setViewableFloor(id, firstItem.index)
    },
    [$]
  )

  // 失去焦点时隐藏按钮 (比如进入了某个用户空间)
  useFocusEffect(
    useCallback(() => {
      return () => $.clearViewableFloor()
    }, [$])
  )

  return {
    /** 可见项变化回调 */
    handleViewableItemsChanged
  }
}

/** 列表项渲染, 参数直接复用 Item 的 Props, 避免两处定义漂移 */
export function useListElements({
  event,
  postId,
  authorId,
  onShowFixedTextarea
}: Pick<ItemProps, 'event' | 'postId' | 'authorId' | 'onShowFixedTextarea'>) {
  const renderItem = useCallback<HandleRenderItem>(
    ({ item, index }) => (
      <Item
        item={item}
        index={index}
        event={event}
        postId={postId}
        authorId={authorId}
        onShowFixedTextarea={onShowFixedTextarea}
      />
    ),
    [authorId, event, onShowFixedTextarea, postId]
  )

  return {
    /** 列表项渲染 */
    renderItem
  }
}
