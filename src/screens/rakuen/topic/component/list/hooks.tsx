/*
 * @Author: czy0729
 * @Date: 2026-12-09 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:00:00
 *
 * 帖子列表专属 hooks
 */
import { useCallback, useRef, useState } from 'react'
import { rakuenStore, useStore } from '@stores'
import { feedback } from '@utils'
import { useFocusEffect } from '@utils/hooks'
import Item from '../item'

import type { HandleRenderItem, HandleViewableItemsChanged, Props } from './types'
import type { Ctx } from '../../types'

/** 右侧进度条与「收起楼层」按钮 */
export function useFixedFloor(onScrollTo: Props['onScrollTo']) {
  const { $ } = useStore<Ctx>()

  /** 当前可见的楼层 id（state 只用于渲染控制） */
  const [viewableItem, setViewableItem] = useState<string>('')

  /** 当前楼层 index（不影响渲染） */
  const viewableIndexRef = useRef<number>(0)

  /** 可见项变化时的处理逻辑 */
  const handleViewableItemsChanged = useCallback<HandleViewableItemsChanged>(
    ({ viewableItems }) => {
      if (!rakuenStore.setting.showFixedToggleFloorBtn || !viewableItems?.length) return

      // 取第一个最靠前的 item
      const firstItem = viewableItems[0]
      const id = String((firstItem?.item as { id?: unknown } | undefined)?.id || '')

      // 避免无意义的重复 setState
      setViewableItem(prev => {
        if (prev === id) return prev
        viewableIndexRef.current = firstItem.index
        return id
      })
    },
    []
  )

  /** 折叠逻辑 */
  const handleToggle = useCallback(() => {
    const id = viewableItem
    if (!id) return

    const prevIndex = viewableIndexRef.current
    $.toggleExpand(id)

    requestAnimationFrame(() => {
      onScrollTo(prevIndex, false, false, 88)
      feedback(true)
    })
  }, [$, onScrollTo, viewableItem])

  // 失去焦点时隐藏按钮 (比如进入了某个用户空间)
  useFocusEffect(
    useCallback(() => {
      return () => setViewableItem('')
    }, [])
  )

  const { expands } = $.state

  return {
    isExpanded: expands.includes(viewableItem),
    handleToggle,
    handleViewableItemsChanged
  }
}

/** 列表项渲染 */
export function useListElements(onShowFixedTextarea: Props['onShowFixedTextarea']) {
  const renderItem = useCallback<HandleRenderItem>(
    ({ item, index }) => (
      <Item item={item} index={index} onShowFixedTextarea={onShowFixedTextarea} />
    ),
    [onShowFixedTextarea]
  )

  return { renderItem }
}
