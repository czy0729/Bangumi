/*
 * @Author: czy0729
 * @Date: 2021-11-26 03:14:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:00:00
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { ListView } from '@components'
import { ITEM_POST_HEIGHT, PaginationList } from '@_'
import { _, useStore } from '@stores'
import { keyExtractor } from '@utils'
import { LIMIT_LIST, WEB } from '@constants'
import { STATUS_BAR_HEIGHT } from '@styles'
import FixedToggle from './fixed-toggle'
import { useFixedFloor, useListElements } from './hooks'
import { LISTVIEW_PROPS, VIEWABILITY_CONFIG } from './ds'
import { styles } from './styles'

import type { ListEmpty } from '@types'
import type { CommentsItemWithSub } from '@stores/rakuen/types'
import type { Props } from './types'
import type { Ctx } from '../../types'

function ListWrap({ forwardRef, onScrollTo, onShowFixedTextarea, onScrollToIndexFailed }: Props) {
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

  const passProps = {
    ...LISTVIEW_PROPS,
    keyExtractor,
    style: _.ios(_.container.content, _.container.flex),
    contentContainerStyle: WEB ? _.container.bottom : styles.list,
    lazy: $.postId ? undefined : 4,
    progressViewOffset: _.ios(STATUS_BAR_HEIGHT, 0),
    removeClippedSubviews: true,
    renderItem,
    estimatedItemHeight: ITEM_POST_HEIGHT,
    viewabilityConfig: VIEWABILITY_CONFIG,
    onViewableItemsChanged: handleViewableItemsChanged,
    onScroll: $.onScroll,
    onScrollToIndexFailed,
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
