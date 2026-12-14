/*
 * @Author: czy0729
 * @Date: 2024-01-09 13:26:07
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-12-31 02:54:29
 */
import { ITEM_COLLECTIONS_GRID_TEXT_HEIGHT, ITEM_SEARCH_HEIGHT } from '@_'
import { _ } from '@stores'
import Item from '../item'
import { ITEM_GRID_MONO_TEXT_HEIGHT } from '../item-grid-mono/ds'

import type { SearchItem } from '@stores/search/types'
import type { RenderItem } from '@types'
import type { GetEstimatedItemHeightOptions } from './types'

export function renderItem({ item, index }: RenderItem<SearchItem>) {
  return <Item {...item} index={index} />
}

/** 列表项估算高度, 网格下为行高 (getItemLayout 的索引同为行索引) */
export function getEstimatedItemHeight({
  isList,
  isMono,
  isMusic,
  numColumns
}: GetEstimatedItemHeightOptions) {
  if (isList) return ITEM_SEARCH_HEIGHT

  const grid = _.grid(numColumns)
  if (isMono) return grid.width + ITEM_GRID_MONO_TEXT_HEIGHT

  return (isMusic ? grid.width : grid.height) + ITEM_COLLECTIONS_GRID_TEXT_HEIGHT
}
