/*
 * @Author: czy0729
 * @Date: 2019-08-25 19:50:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 14:10:00
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Loading } from '@components'
import { PaginationList } from '@_'
import { _, useStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { CharacterRow } from '@tinygrail/ui'
import { TINYGRAIL_LIST_PROPS } from '@tinygrail/styles'

import type { CharacterRowProps } from '@tinygrail/ui'
import type { Ctx, TabsKey } from '../types'

const EVENT = {
  id: '英灵殿.跳转'
} as const

type Props = {
  id: TabsKey
}

function List({ id }: Props) {
  const { $ } = useStore<Ctx>()
  const { sort } = $.state

  const renderItem = useCallback(
    ({ item, index }: { item: unknown; index: number }) => {
      const row = item as CharacterRowProps
      return (
        <CharacterRow
          {...row}
          index={index}
          rank={row.rank || index + 1}
          type={id}
          event={EVENT}
          sort={sort}
          showMenu
        />
      )
    },
    [id, sort]
  )

  const onHeaderRefresh = useStableFn(() => $.fetchList(id, true))

  const list = $.computedList(id)
  if (!list._loaded) return <Loading style={_.container.flex} color={_.colorTinygrailText} />

  return (
    <PaginationList
      {...TINYGRAIL_LIST_PROPS}
      data={list.list}
      limit={25}
      renderItem={renderItem}
      onHeaderRefresh={onHeaderRefresh}
    />
  )
}

export default observer(List)
