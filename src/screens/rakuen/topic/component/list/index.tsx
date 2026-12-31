/*
 * @Author: czy0729
 * @Date: 2021-11-26 03:14:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:00:00
 */
import { useMemo, useRef } from 'react'
import { observer } from 'mobx-react'
import { ListView } from '@components'
import { PaginationList } from '@_'
import { _, useStore } from '@stores'
import { keyExtractor } from '@utils'
import { useStableFn } from '@utils/hooks'
import { LIMIT_LIST, WEB } from '@constants'
import { STATUS_BAR_HEIGHT } from '@styles'
import FixedToggle from './fixed-toggle'
import { useFixedFloor, useListElements } from './hooks'
import { LISTVIEW_PROPS, VIEWABILITY_CONFIG } from './ds'
import { styles } from './styles'

import type { ListEmpty, ScrollEvent } from '@types'
import type { CommentsItemWithSub } from '@stores/rakuen/types'
import type { Props } from './types'
import type { Ctx } from '../../types'

function ListWrap({
  editingHeight,
  fixedTextareaRef,
  forwardRef,
  onScrollTo,
  onShowFixedTextarea,
  onScrollToIndexFailed,
  scrollOffset
}: Props) {
  const { $ } = useStore<Ctx>()

  const { handleViewableItemsChanged } = useFixedFloor()

  const { topicId } = $
  const event = useMemo(
    () =>
      ({
        id: '帖子.跳转',
        data: { topicId }
      } as const),
    [topicId]
  )

  const { renderItem } = useListElements({
    event,
    postId: $.postId,
    authorId: $.topic.userId,
    onShowFixedTextarea
  })

  const gesture = useRef<'idle' | 'drag' | 'released' | 'momentum'>('idle')
  const reportScroll = useStableFn(({ nativeEvent }: ScrollEvent, begin: boolean = false) => {
    const { contentOffset, contentSize, layoutMeasurement } = nativeEvent
    const end = contentSize.height - layoutMeasurement.height
    const offset = Math.max(0, Math.min(contentOffset.y, end))
    fixedTextareaRef.current?.onListScroll(offset, begin)
  })
  const onScrollBeginDrag = useStableFn((event: ScrollEvent) => {
    gesture.current = editingHeight ? 'drag' : 'idle'
    if (editingHeight) reportScroll(event, true)
  })
  const onScroll = useStableFn((event: ScrollEvent) => {
    $.onScroll(event)
    if (editingHeight && (gesture.current === 'drag' || gesture.current === 'momentum')) {
      reportScroll(event)
    }
  })
  const onScrollEndDrag = useStableFn((event: ScrollEvent) => {
    if (gesture.current !== 'drag') return
    reportScroll(event)
    gesture.current = 'released'
  })
  const onMomentumScrollBegin = useStableFn(() => {
    if (gesture.current === 'released') gesture.current = 'momentum'
  })
  const onMomentumScrollEnd = useStableFn(() => {
    gesture.current = 'idle'
  })
  const paddingBottom = editingHeight ? editingHeight + _.sm : _.bottom
  const listStyle = useMemo(() => ({ ...styles.list, paddingBottom }), [paddingBottom])
  const passProps = {
    ...LISTVIEW_PROPS,
    keyExtractor,
    style: _.ios(_.container.content, _.container.flex),
    contentContainerStyle: WEB ? _.container.bottom : listStyle,
    lazy: $.postId ? undefined : 4,
    progressViewOffset: _.ios(STATUS_BAR_HEIGHT, 0),
    removeClippedSubviews: true,
    renderItem,
    viewabilityConfig: VIEWABILITY_CONFIG,
    onViewableItemsChanged: handleViewableItemsChanged,
    onScrollBeginDrag,
    onScroll,
    onScrollEndDrag,
    onMomentumScrollBegin,
    onMomentumScrollEnd,
    onScrollToIndexFailed,
    scrollOffset,
    onHeaderRefresh: $.fetchTopic
  } as const

  // $.comments 是 freeze 的只读结构, 列表侧按可写类型消费 (不做任何修改)
  const comments = $.comments as unknown as ListEmpty<CommentsItemWithSub>
  const { list } = comments

  return (
    <>
      {WEB || list.length <= LIMIT_LIST ? (
        <ListView {...passProps} ref={forwardRef} data={comments} />
      ) : (
        <PaginationList {...passProps} forwardRef={forwardRef} data={list} limit={24} />
      )}
      <FixedToggle onScrollTo={onScrollTo} />
    </>
  )
}

export default observer(ListWrap)
