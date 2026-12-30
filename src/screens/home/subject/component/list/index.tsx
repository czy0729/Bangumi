/*
 * @Author: czy0729
 * @Date: 2020-04-06 05:41:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 01:56:25
 *
 * 条目页面滚动容器 (头部区块 + 吐槽列表)
 */
import { useMemo } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { FooterEmptyData, ListView } from '@components'
import { ITEM_COMMENT_HEIGHT } from '@_'
import { _, useStore } from '@stores'
import { keyExtractor } from '@utils'
import { TEXT_18X } from '@constants'
import HeaderComponent from '../header-component'
import { renderItem } from './utils'
import { refreshControlProps } from './ds'

import type { Ctx } from '../../types'
import type { Props } from './types'

function List({ forwardRef, onScrollIntoViewIfNeeded, onBlockRef, onScrollBeginDrag }: Props) {
  const { $ } = useStore<Ctx>()

  const elHeader = useMemo(
    () => (
      <HeaderComponent
        onScrollIntoViewIfNeeded={onScrollIntoViewIfNeeded}
        onBlockRef={onBlockRef}
      />
    ),
    [onBlockRef, onScrollIntoViewIfNeeded]
  )

  const { nsfw } = $
  const showCommentFooter = $.showComment[1]
  const elFooterEmpty = useMemo(
    () =>
      !showCommentFooter ? (
        <View />
      ) : (
        <FooterEmptyData style={_.container.plain} text={nsfw ? TEXT_18X : undefined} />
      ),
    [nsfw, showCommentFooter]
  )

  return (
    <ListView
      ref={forwardRef}
      keyExtractor={keyExtractor}
      keyboardDismissMode='on-drag'
      contentContainerStyle={_.container.bottom}
      data={$.subjectComments}
      scrollEventThrottle={20}
      initialNumToRender={1}
      estimatedItemHeight={ITEM_COMMENT_HEIGHT}
      itemHeightKey={$.subjectId}
      refreshControlProps={refreshControlProps()}
      ListHeaderComponent={elHeader}
      renderItem={renderItem}
      footerEmptyDataComponent={elFooterEmpty}
      onScroll={$.onScroll}
      onScrollBeginDrag={onScrollBeginDrag}
      onHeaderRefresh={$.onHeaderRefresh}
      onFooterRefresh={$.fetchSubjectComments}
    />
  )
}

export default observer(List)
