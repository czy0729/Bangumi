/*
 * @Author: czy0729
 * @Date: 2022-07-27 05:24:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 15:58:19
 *
 * 搜索结果条目, 列表布局渲染 ItemSearch, 网格布局渲染条目 / 人物网格条目
 */
import { observer } from 'mobx-react'
import { ItemSearch } from '@_'
import { collectionStore, useStore } from '@stores'
import { MODEL_SUBJECT_TYPE } from '@constants'
import { EVENT } from '../ds'
import ItemGrid from '../item-grid'
import ItemGridMono from '../item-grid-mono'

import type { SubjectTypeCn } from '@types'
import type { Ctx } from '../../types'
import type { Props } from './types'

function Item({ index, ...item }: Props) {
  const { $, navigation } = useStore<Ctx>()

  const typeCn = MODEL_SUBJECT_TYPE.getTitle<SubjectTypeCn>(item.type)
  const collection = collectionStore.collect(String(item.id).replace('/subject/', ''))
  const { value: highlight } = $.state

  if (!$.isList) {
    if ($.isMono)
      return <ItemGridMono index={index} {...item} highlight={highlight} highlightSplit />

    return (
      <ItemGrid
        index={index}
        {...item}
        typeCn={typeCn}
        collection={collection}
        highlight={highlight}
        highlightSplit
      />
    )
  }

  return (
    <ItemSearch
      navigation={navigation}
      {...item}
      index={index}
      event={EVENT}
      typeCn={typeCn}
      collection={collection}
      highlight={highlight}
      highlightSplit
    />
  )
}

export default observer(Item)
