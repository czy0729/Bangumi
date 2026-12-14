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
import { useStore } from '@stores'
import { keyExtractor, stl } from '@utils'
import { ENTERING_ANIMATIONS_NUM } from '../ds'
import { useScrollTopOnRefresh } from './hooks'
import { getEstimatedItemHeight, renderItem } from './utils'
import { styles } from './styles'

import type { Ctx } from '../../types'

function List() {
  const { $ } = useStore<Ctx>()

  const { _loaded, pagination } = $.search
  const { value, cat, legacy } = $.state
  const handleRef = useScrollTopOnRefresh({
    loaded: _loaded,
    page: pagination.page,
    identity: `${value}|${cat}|${legacy}`
  })

  if (!_loaded) return null

  const { layout } = $.state
  const { isList, isMono, numColumns } = $

  return (
    <ListView
      ref={handleRef}
      // 网格下 FlatList 不支持原地修改 numColumns, 列数变化时以 key 强制重建
      key={isList ? layout : `${layout}|${numColumns}`}
      keyExtractor={keyExtractor}
      contentContainerStyle={stl(
        styles.contentContainerStyle,
        !isList && styles.contentContainerStyleGrid
      )}
      data={$.search}
      numColumns={isList ? undefined : numColumns}
      estimatedItemHeight={getEstimatedItemHeight({
        isList,
        isMono,
        isMusic: $.isMusic,
        numColumns
      })}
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
