/*
 * @Author: czy0729
 * @Date: 2019-05-25 22:57:29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * 收藏列表、工具栏与分页
 */
import { memo, useCallback, useMemo } from 'react'
import { ListView } from '@components'
import { ITEM_COLLECTIONS_HEIGHT } from '@_'
import { keyExtractor } from '@utils'
import Item from '../item'
import Pagination from '../pagination'
import ToolBar from '../tool-bar'

import type { ListViewScrollMethods } from '@components'
import type { Props as ItemProps } from '../item/types'
import type { ContentProps } from './types'

function List({
  page,
  data,
  numColumns,
  userPagination,
  forwardRef,
  onConnect,
  onHeaderRefresh,
  onFooterRefresh,
  header,
  ...scrollProps
}: ContentProps) {
  const { page: pageCurrent, pageTotal } = data.pagination
  const listHeader = useMemo(
    () => (
      <>
        {header}
        <ToolBar page={page} pageCurrent={pageCurrent} pageTotal={pageTotal} />
      </>
    ),
    [header, page, pageCurrent, pageTotal]
  )
  const handleRef = useCallback(
    (ref: ListViewScrollMethods | null) => {
      forwardRef(ref, page)
      onConnect?.(ref)
    },
    [forwardRef, onConnect, page]
  )
  const renderItem = useCallback(
    ({ item, index }: Pick<ItemProps, 'item' | 'index'>) => (
      <Item item={item} index={index} page={page} numColumns={numColumns} />
    ),
    [numColumns, page]
  )

  return (
    <ListView
      {...scrollProps}
      ref={handleRef}
      keyExtractor={keyExtractor}
      data={data}
      numColumns={numColumns}
      estimatedItemHeight={numColumns ? 0 : ITEM_COLLECTIONS_HEIGHT}
      keyboardDismissMode='on-drag'
      scrollEventThrottle={16}
      ListHeaderComponent={listHeader}
      ListFooterComponent={userPagination ? <Pagination pageTotal={pageTotal} /> : undefined}
      renderItem={renderItem}
      onHeaderRefresh={userPagination ? undefined : onHeaderRefresh}
      onFooterRefresh={userPagination ? undefined : onFooterRefresh}
    />
  )
}

export default memo(List)
