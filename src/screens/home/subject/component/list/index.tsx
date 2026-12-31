/*
 * @Author: czy0729
 * @Date: 2020-04-06 05:41:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 01:56:25
 *
 * 条目页面滚动容器 (头部区块 + 吐槽列表)
 */
import { useCallback, useMemo, useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { FooterEmptyData, ListView, Touchable } from '@components'
import { ITEM_COMMENT_HEIGHT } from '@_'
import { _, rakuenStore, useStore } from '@stores'
import { getIsBlockedUser, keyExtractor } from '@utils'
import { useStableFn } from '@utils/hooks'
import { TEXT_18X } from '@constants'
import HeaderComponent from '../header-component'
import { renderItem } from './utils'
import { refreshControlProps } from './ds'

import type { SubjectCommentsItem } from '@stores/subject/types'
import type { RenderItem } from '@types'
import type { Ctx } from '../../types'
import type { Props } from './types'

function List({
  forwardRef,
  onScrollIntoViewIfNeeded,
  onBlockRef,
  onScrollBeginDrag,
  scrollOffset
}: Props) {
  const { $ } = useStore<Ctx>()
  const [readyHeight, setReadyHeight] = useState<number | null>(null)

  const handleHeaderReady = useStableFn((height: number) => {
    if (height > 0) setReadyHeight(height)
  })
  const handleHeaderHeight = useStableFn((height: number) => {
    if (height <= 0) return
    setReadyHeight(prev => (prev == null ? prev : height))
  })

  const elHeader = useMemo(
    () => (
      <HeaderComponent
        onScrollIntoViewIfNeeded={onScrollIntoViewIfNeeded}
        onBlockRef={onBlockRef}
        onReady={handleHeaderReady}
        onHeightChange={handleHeaderHeight}
      />
    ),
    [handleHeaderHeight, handleHeaderReady, onBlockRef, onScrollIntoViewIfNeeded]
  )

  const rawComments = $.subjectComments
  const blockUserIds = rakuenStore.blockUserIds
  const blockKey = blockUserIds.join(',')
  const subjectComments = useMemo(() => {
    const list = rawComments.list.filter(
      item =>
        !getIsBlockedUser(
          blockUserIds,
          item.userName,
          item.userId,
          `Subject|${$.subjectId}`
        )
    )
    if (list.length === rawComments.list.length) return rawComments
    return { ...rawComments, list }
  }, [$.subjectId, blockUserIds, rawComments])

  const handleRenderItem = useCallback(
    (info: RenderItem<SubjectCommentsItem>) => renderItem(info, readyHeight),
    [readyHeight]
  )

  const { nsfw } = $
  const showCommentFooter = $.showComment[1]
  const allFiltered = rawComments.list.length > 0 && subjectComments.list.length === 0
  const hasMore =
    !!rawComments._loaded &&
    (rawComments._reverse
      ? rawComments.pagination.page > 1
      : rawComments.pagination.page < rawComments.pagination.pageTotal)
  const handleLoadMore = useStableFn(() => {
    void $.fetchSubjectComments().catch(() => false)
  })
  const elFooterEmpty = useMemo(
    () =>
      !showCommentFooter ? (
        <View />
      ) : allFiltered && hasMore ? (
        <Touchable onPress={handleLoadMore}>
          <FooterEmptyData
            style={_.container.plain}
            text='当前页评论已屏蔽，点击加载更多'
          />
        </Touchable>
      ) : (
        <FooterEmptyData style={_.container.plain} text={nsfw ? TEXT_18X : undefined} />
      ),
    [allFiltered, handleLoadMore, hasMore, nsfw, showCommentFooter]
  )

  return (
    <ListView
      ref={forwardRef}
      keyExtractor={keyExtractor}
      keyboardDismissMode='on-drag'
      contentContainerStyle={_.container.bottom}
      data={subjectComments}
      scrollOffset={scrollOffset}
      scrollEventThrottle={20}
      initialNumToRender={1}
      estimatedItemHeight={ITEM_COMMENT_HEIGHT}
      itemHeightKey={`${$.subjectId}#${blockKey}`}
      extraData={readyHeight}
      refreshControlProps={refreshControlProps()}
      ListHeaderComponent={elHeader}
      renderItem={handleRenderItem}
      footerEmptyDataComponent={elFooterEmpty}
      onScroll={$.onScroll}
      onScrollBeginDrag={onScrollBeginDrag}
      onHeaderRefresh={$.onHeaderRefresh}
      onFooterRefresh={hasMore ? $.fetchSubjectComments : undefined}
    />
  )
}

export default observer(List)
