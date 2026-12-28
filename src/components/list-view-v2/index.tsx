/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 长列表：刷新、分页与滚动保护
 */
import { forwardRef, useMemo } from 'react'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { IOS, LIST_EMPTY } from '@constants'
import { ErrorBoundary } from '../error-boundary'
import {
  DEFAULT_MAX_TO_RENDER_PER_BATCH,
  DEFAULT_PROPS,
  DEFAULT_UPDATE_CELLS_BATCHING_PERIOD,
  DEFAULT_WINDOW_SIZE,
  REFRESH_STATE
} from '../list-view/ds'
import Footer from '../list-view/footer'
import { useListData } from '../list-view/hooks/useListData'
import { useRenderRefreshControl } from '../list-view/hooks/useRenderRefreshControl'
import { useScrollMethods } from '../list-view/hooks/useScrollMethods'
import { Touchable } from '../touchable'
import { END_THRESHOLD, SCROLL_EVENT_MS } from './ds'
import { useRefreshState, useScrollProtection } from './hooks'
import List from './list'

import type { ForwardedRef } from 'react'
import type { ListEmpty } from '@types'
import type { ListViewScrollMethods } from '../list-view/types'
import type { Props } from './types'

const ListViewComponent = forwardRef(function ListViewComponent<T>(
  props: Props<T>,
  ref: ForwardedRef<ListViewScrollMethods>
) {
  const {
    data = LIST_EMPTY as ListEmpty<T>,
    sections: rawSections,
    sectionKey,
    itemHeightKey,
    optimize = true,
    maxToRenderPerBatch = optimize ? DEFAULT_MAX_TO_RENDER_PER_BATCH : undefined,
    updateCellsBatchingPeriod = optimize ? DEFAULT_UPDATE_CELLS_BATCHING_PERIOD : undefined,
    windowSize = optimize ? DEFAULT_WINDOW_SIZE : undefined,
    initialNumToRender = 10,
    onEndReachedThreshold = END_THRESHOLD,
    scrollEventThrottle = SCROLL_EVENT_MS,
    scrollToTop: _scrollToTop,
    showFooter = true,
    showMesume = true,
    ListFooterComponent,
    footerEmptyDataComponent,
    footerEmptyDataText = DEFAULT_PROPS.footerEmptyDataText,
    footerFailureText = DEFAULT_PROPS.footerFailureText,
    footerNoMoreDataComponent,
    footerNoMoreDataText: _footerNoMoreDataText,
    footerRefreshingText = DEFAULT_PROPS.footerRefreshingText,
    footerLoadingColor,
    footerTextType = DEFAULT_PROPS.footerTextType,
    onHeaderRefresh,
    onFooterRefresh,
    progressViewOffset,
    refreshControlProps = DEFAULT_PROPS.refreshControlProps,
    ...rest
  } = props
  const { connectRef } = useScrollMethods(ref)
  const { list, sections } = useListData<T>({ data, sections: rawSections, sectionKey })
  const { state, refreshing, generation, refresh, loadMore, retry, beginDrag } = useRefreshState<T>(
    {
      data,
      itemHeightKey,
      onHeaderRefresh,
      onFooterRefresh
    }
  )
  const scroll = useScrollProtection(props, beginDrag)
  const renderControl = useRenderRefreshControl({
    data,
    refreshState: refreshing ? REFRESH_STATE.HeaderRefreshing : REFRESH_STATE.Idle,
    rawOnHeaderRefresh: onHeaderRefresh,
    onHeaderRefresh: refresh,
    progressViewOffset,
    refreshControlProps
  })
  const page = data.pagination?.page
  const pageTotal = data.pagination?.pageTotal
  const filterText = data._filter ? String(data._filter) : undefined
  const footer = useMemo(() => {
    if (ListFooterComponent != null || !showFooter) return ListFooterComponent ?? null
    const content = (
      <Footer
        filterText={filterText}
        footerEmptyDataComponent={footerEmptyDataComponent}
        footerEmptyDataText={footerEmptyDataText}
        footerFailureText={footerFailureText}
        footerNoMoreDataComponent={footerNoMoreDataComponent}
        footerRefreshingText={footerRefreshingText}
        footerLoadingColor={footerLoadingColor}
        footerTextType={footerTextType}
        page={page}
        pageTotal={pageTotal}
        refreshState={state}
        showMesume={showMesume}
      />
    )
    if (state !== REFRESH_STATE.Failure) return content
    return (
      <Touchable accessibilityRole='button' accessibilityLabel='重新加载' onPress={retry}>
        {content}
      </Touchable>
    )
  }, [
    ListFooterComponent,
    showFooter,
    filterText,
    footerEmptyDataComponent,
    footerEmptyDataText,
    footerFailureText,
    footerNoMoreDataComponent,
    footerRefreshingText,
    footerLoadingColor,
    footerTextType,
    page,
    pageTotal,
    state,
    showMesume,
    retry
  ])

  return (
    <ErrorBoundary>
      <List
        connectRef={connectRef}
        data={list as T[]}
        sections={sectionKey || rawSections ? sections : undefined}
        generation={generation}
        itemHeightKey={itemHeightKey}
        ListHeaderComponentStyle={_.container.block}
        ListFooterComponentStyle={_.container.block}
        ListFooterComponent={footer}
        refreshing={refreshing}
        refreshControl={renderControl()}
        onRefresh={onHeaderRefresh ? refresh : undefined}
        onEndReached={onFooterRefresh ? loadMore : undefined}
        onEndReachedThreshold={onEndReachedThreshold}
        maxToRenderPerBatch={maxToRenderPerBatch}
        updateCellsBatchingPeriod={updateCellsBatchingPeriod}
        initialNumToRender={initialNumToRender}
        windowSize={windowSize}
        scrollEventThrottle={scrollEventThrottle}
        scrollIndicatorInsets={DEFAULT_PROPS.scrollIndicatorInsets}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
        overScrollMode='always'
        alwaysBounceVertical={!!(IOS && onHeaderRefresh && !rest.horizontal)}
        alwaysBounceHorizontal={false}
        {...rest}
        {...scroll}
      />
    </ErrorBoundary>
  )
})

export const ListView = observer(ListViewComponent) as typeof import('../list-view').ListView
export default ListView
