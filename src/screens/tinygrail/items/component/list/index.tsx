/*
 * @Author: czy0729
 * @Date: 2024-12-26 01:27:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 20:20:00
 */
import { observer } from 'mobx-react'
import { Loading } from '@components'
import { _, useStore } from '@stores'
import { ITEMS_USED } from '@tinygrail/_/characters-modal'
import TinygrailScrollView from '@tinygrail/_/scroll-view'
import Item from '../item'
import { memoStyles } from './styles'

import type { Ctx, ItemsKeys } from '../../types'

function List() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()

  const list = $.items.list
    .slice()
    .sort(
      (a, b) =>
        (ITEMS_USED[b.name as ItemsKeys] || 0) - (ITEMS_USED[a.name as ItemsKeys] || 0)
    )

  if (!list.length) {
    return <Loading style={styles.state} color={_.colorTinygrailText} />
  }

  return (
    <TinygrailScrollView
      style={styles.state}
      contentContainerStyle={styles.content}
      onRefresh={$.fetchItems}
    >
      {list.map(item => (
        <Item key={item.id} item={item} />
      ))}
    </TinygrailScrollView>
  )
}

export default observer(List)
