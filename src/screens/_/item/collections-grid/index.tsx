/*
 * @Author: czy0729
 * @Date: 2019-05-26 14:45:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 08:05:00
 */
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { x18 } from '@utils'
import { InView } from '../../base'
import Item from './item'

export { ITEM_COLLECTIONS_GRID_TEXT_HEIGHT } from './ds'

import type { Props as ItemCollectionsGridProps } from './types'
export type { ItemCollectionsGridProps }

export const ItemCollectionsGrid = observer(
  ({
    style,
    num = 3,
    index,
    id,
    name,
    nameCn,
    sub,
    cover,
    cdn,
    score,
    rank,
    typeCn,
    collection,
    userCollection,
    airtime,
    aid,
    wid,
    mid,
    isRectangle,
    hideScore,
    highlight,
    highlightSplit,
    offset,
    event
  }: ItemCollectionsGridProps) => {
    const gridStyles = _.grid(num)

    return (
      <Item
        style={style}
        gridStyles={gridStyles}
        id={id}
        name={name}
        nameCn={nameCn}
        sub={sub}
        cover={cover}
        cdn={cdn !== undefined ? cdn : !x18(id, nameCn || name)}
        score={score}
        rank={rank}
        typeCn={typeCn}
        collection={collection}
        userCollection={userCollection}
        airtime={airtime}
        aid={aid}
        wid={wid}
        mid={mid}
        isRectangle={isRectangle}
        hideScore={hideScore}
        highlight={highlight}
        highlightSplit={highlightSplit}
        y={index !== undefined ? InView.y(index, gridStyles.height + 36, offset, num) : undefined}
        event={event}
      />
    )
  }
)

export default ItemCollectionsGrid
