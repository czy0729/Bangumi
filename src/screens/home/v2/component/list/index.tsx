/*
 * @Author: czy0729
 * @Date: 2019-03-14 15:13:57
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-22 12:00:00
 *
 * 首页条目列表: 列表布局 (网格布局见 grid)
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Loading } from '@components'
import { SkeletonScrollContext, useSkeletonScroll } from '@components/skeleton/hooks'
import { PaginationList } from '@_'
import { systemStore, useStore } from '@stores'
import { MODEL_SETTING_HOME_LAYOUT } from '@constants'
import Grid from '../grid/index.lazy'
import { getItemHeight } from '../item/ds'
import { useListElements, useListStyle } from './hooks'
import { keyExtractor } from './utils'

import type { ScrollToIndex } from '@components'
import type { Ctx } from '../../types'
import type { ItemType, Props } from './types'

function ListWrap({ title = '全部' }: Props) {
  const { $ } = useStore<Ctx>()

  const isSingleTab = $.tabs.length <= 1
  const style = useListStyle(isSingleTab)
  const { motion, handleScroll } = useSkeletonScroll($.onScroll)

  const handleForwardRef = useCallback(
    (ref: { scrollToIndex: ScrollToIndex }) => $.forwardRef(ref, title),
    [$, title]
  )

  const data = $.currentCollection(title)
  const homeFilter = systemStore.setting.homeFilter
  const showItem = $.showItem(title)
  const { elListHeaderComponent, elEmpty, handleRenderItem } = useListElements({
    title,
    showItem,
    homeFilter,
    length: data.list.length
  })

  if (systemStore.setting.homeLayout === MODEL_SETTING_HOME_LAYOUT.getValue('网格')) {
    return <Grid title={title} />
  }
  if (!$.collectionReady) return <Loading />
  if (!showItem) return null

  return (
    <SkeletonScrollContext.Provider value={motion}>
      <PaginationList
        keyExtractor={keyExtractor}
        forwardRef={handleForwardRef}
        contentContainerStyle={style}
        progressViewOffset={style.paddingTop}
        data={data.list as ItemType[]}
        limit={16}
        estimatedItemHeight={getItemHeight(true)}
        keyboardDismissMode='on-drag'
        ListHeaderComponent={elListHeaderComponent}
        // 空表时由这里直接给 footer, 不依赖全局列表按秒级 _loaded 判定的空态;
        // 非空时仍走内部 footer, 两处用的是同一个 Empty 组件 (文案由 length 决定), 不存在两套空态
        ListFooterComponent={data.list.length ? undefined : elEmpty}
        renderItem={handleRenderItem}
        footerEmptyDataComponent={elEmpty}
        footerNoMoreDataComponent={elEmpty}
        footerNoMoreDataText=''
        scrollEventThrottle={16}
        onScroll={handleScroll}
        onHeaderRefresh={$.onHeaderRefresh}
        onFooterRefresh={title === '游戏' ? $.onFooterRefresh : undefined}
      />
    </SkeletonScrollContext.Provider>
  )
}

export default observer(ListWrap)
