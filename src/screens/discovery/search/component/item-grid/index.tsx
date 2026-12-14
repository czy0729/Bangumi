/*
 * @Author: czy0729
 * @Date: 2026-12-14 07:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 15:58:19
 *
 * 搜索条目网格布局条目, 复用 ItemCollectionsGrid
 */
import { observer } from 'mobx-react'
import { ItemCollectionsGrid } from '@_'
import { _, useStore } from '@stores'
import { EVENT } from '../item/ds'
import { getAirtime } from './utils'

import type { Ctx } from '../../types'
import type { Props } from './types'

function ItemGrid({
  index,
  id,
  name,
  nameCn,
  cover,
  tip,
  score,
  rank,
  typeCn,
  collection,
  highlight,
  highlightSplit
}: Props) {
  const { $ } = useStore<Ctx>()

  const numColumns = $.numColumns

  return (
    <ItemCollectionsGrid
      style={(_.isPad || _.isLandscape) && !(index % numColumns) && _.container.left}
      index={index}
      num={numColumns}
      id={id}
      name={name}
      nameCn={nameCn}
      cover={cover}
      score={score}
      rank={rank}
      typeCn={typeCn || undefined}
      collection={collection}
      airtime={getAirtime(tip)}
      highlight={highlight}
      highlightSplit={highlightSplit}
      isRectangle={typeCn === '音乐'}
      event={EVENT}
    />
  )
}

export default observer(ItemGrid)
