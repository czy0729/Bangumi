/*
 * @Author: czy0729
 * @Date: 2019-05-15 15:35:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 15:58:19
 *
 * 搜索结果列表, 网格布局时按列数展示
 */
import { observer } from 'mobx-react'
import { ListView } from '@components'
import { ITEM_COLLECTIONS_GRID_TEXT_HEIGHT, ITEM_SEARCH_HEIGHT } from '@_'
import { _, useStore } from '@stores'
import { keyExtractor } from '@utils'
import { ENTERING_ANIMATIONS_NUM } from '../ds'
import { ITEM_GRID_MONO_TEXT_HEIGHT } from '../item-grid-mono/ds'
import { renderItem } from './utils'
import { styles } from './styles'

import type { Ctx } from '../../types'

function List() {
  const { $ } = useStore<Ctx>()

  if (!$.search._loaded) return null

  const { layout } = $.state
  const { isList, isMono, numColumns } = $

  const grid = _.grid(numColumns)

  // 网格 getItemLayout 的索引同为行索引, 估算行高 = 封面 + 文字区
  const estimatedItemHeight = isList
    ? ITEM_SEARCH_HEIGHT
    : isMono
    ? grid.width + ITEM_GRID_MONO_TEXT_HEIGHT
    : ($.isMusic ? grid.width : grid.height) + ITEM_COLLECTIONS_GRID_TEXT_HEIGHT

  return (
    <ListView
      // 网格下 FlatList 不支持原地修改 numColumns, 列数变化时以 key 强制重建
      key={isList ? layout : `${layout}|${numColumns}`}
      keyExtractor={keyExtractor}
      contentContainerStyle={styles.contentContainerStyle}
      data={$.search}
      numColumns={isList ? undefined : numColumns}
      estimatedItemHeight={estimatedItemHeight}
      skipEnteringExitingAnimations={ENTERING_ANIMATIONS_NUM}
      keyboardDismissMode='on-drag'
      renderItem={renderItem}
      onScroll={$.onScroll}
      onHeaderRefresh={$.onHeaderRefresh}
      onFooterRefresh={$.doSearch}
    />
  )
}

export default observer(List)
