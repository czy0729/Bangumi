/*
 * @Author: czy0729
 * @Date: 2019-08-25 19:50:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 */
import { useCallback } from 'react'
import type { ComponentProps } from 'react'
import { observer } from 'mobx-react'
import { Loading } from '@components'
import { PaginationList } from '@_'
import { _, useStore } from '@stores'
import { CharacterRow } from '@tinygrail/ui'
import { TINYGRAIL_LIST_PROPS } from '@tinygrail/styles'
import { EVENT } from './ds'

import type { Ctx } from '../../types'
import type { Props } from './types'

function List({ id }: Props) {
  const { $ } = useStore<Ctx>()

  const { sort } = $.state

  const renderItem = useCallback(
    ({ item, index }: { item: unknown; index: number }) => {
      const row = item as ComponentProps<typeof CharacterRow>
      return (
        <CharacterRow
          {...row}
          index={index}
          rank={row.rank || index + 1}
          type='chara'
          event={EVENT}
          sort={sort}
          showMenu
        />
      )
    },
    [sort]
  )

  const list = $.computedList(id)
  if (!list._loaded) return <Loading style={_.container.flex} color={_.colorTinygrailText} />

  return (
    <PaginationList
      {...TINYGRAIL_LIST_PROPS}
      data={list.list}
      limit={25}
      renderItem={renderItem}
      onHeaderRefresh={$.fetchList}
    />
  )
}

export default observer(List)
