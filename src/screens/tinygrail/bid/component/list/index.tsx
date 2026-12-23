/*
 * @Author: czy0729
 * @Date: 2019-08-25 19:50:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 10:00:00
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Loading } from '@components'
import { PaginationList } from '@_'
import { _, useStore } from '@stores'
import { TINYGRAIL_LIST_PROPS } from '@tinygrail/_/ds'
import { AUCTION_STATE } from '@tinygrail/ui'
import Item from '../item'
import { keyExtractor } from './utils'
import { EVENT, GO } from './ds'

import type { Ctx, TabsKeys } from '../../types'

function List({ id }: { id: TabsKeys }) {
  const { $ } = useStore<Ctx>()

  const { sort } = $.state
  const handleRenderItem = useCallback(
    ({ item, index }) => {
      const isAuctioning = id === 'auction' && item.state === AUCTION_STATE.AUCTIONING
      return (
        <Item
          {...item}
          index={index}
          type={id}
          event={EVENT}
          go={GO[id]}
          onAuctionCancel={$.doAuctionCancel}
          showMenu
          sort={sort}
          topWeekRank={isAuctioning ? $.topWeekRank(item.monoId) : ''}
        />
      )
    },
    [$, id, sort]
  )
  const handleHeaderRefresh = useCallback(() => $.fetchList(id), [$, id])

  const list = $.computedList(id)
  if (!list._loaded) return <Loading style={_.container.flex} color={_.colorTinygrailText} />

  return (
    <PaginationList
      {...TINYGRAIL_LIST_PROPS}
      keyExtractor={keyExtractor}
      style={_.container.flex}
      contentContainerStyle={_.container.bottom}
      data={list.list}
      renderItem={handleRenderItem}
      onHeaderRefresh={handleHeaderRefresh}
    />
  )
}

export default observer(List)
