/*
 * @Author: czy0729
 * @Date: 2019-08-25 19:50:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-09 13:30:07
 */
import { useCallback, useContext } from 'react'
import { observer } from 'mobx-react'
import { Loading } from '@components'
import { PaginationList } from '@_'
import { _, useStore } from '@stores'
import { TINYGRAIL_LIST_PROPS } from '@tinygrail/_/ds'
import { CardContext } from '../../context'
import { cardColumns, keyExtractor, renderCard, renderItem } from './utils'
import { memoStyles } from './styles'

import type { Ctx, TabsKey } from '../../types'

function List({ id }: { id: TabsKey }) {
  const { $ } = useStore<Ctx>()
  const card = useContext(CardContext)
  const list = $.list(id)
  const handleHeaderRefresh = useCallback(
    () => Promise.all([$.fetchList(id), $.fetchInvested(true)]),
    [$, id]
  )
  if (!list._loaded) return <Loading style={_.container.flex} color={_.colorTinygrailText} />

  const styles = memoStyles()
  const columns = card ? cardColumns() : 1
  return (
    <PaginationList
      {...TINYGRAIL_LIST_PROPS}
      keyExtractor={keyExtractor}
      key={columns}
      style={card ? styles.cards : _.container.tinygrail}
      contentContainerStyle={card ? styles.grid : styles.list}
      numColumns={columns}
      data={list.list}
      limit={24}
      renderItem={card ? renderCard : renderItem}
      onHeaderRefresh={handleHeaderRefresh}
    />
  )
}

export default observer(List)
