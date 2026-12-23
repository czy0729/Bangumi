/*
 * @Author: czy0729
 * @Date: 2020-05-03 14:48:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-06-25 22:15:48
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Touchable } from '@components'
import { _, useStore } from '@stores'
import TinygrailItem from '@tinygrail/_/item'
import Character from '../character'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function ItemEdit({ item, type, users, event }) {
  const { $ } = useStore<Ctx>()

  const styles = memoStyles()

  const { sort, editing, editingIds } = $.state
  const { id, monoId, state } = item
  const isActive = editing && Object.prototype.hasOwnProperty.call(editingIds, id)
  const rowProps = {
    ...item,
    type,
    users: users === 'ico' ? $.mpiUsers[monoId] : users,
    sort,
    event,
    withoutFeedback: editing,
    showMenu: !editing,
    showStatus: true
  }
  if (type === 'chara') {
    const row = <Character {...rowProps} selected={!!isActive} />
    if (!editing) return row

    return (
      <Touchable
        accessibilityRole='checkbox'
        accessibilityLabel={`${item.name || id}，${state ?? '—'} 股`}
        accessibilityState={{ checked: !!isActive }}
        onPress={() => $.toggleEditingId(id, state)}
      >
        <View
          pointerEvents='none'
          accessibilityElementsHidden
          importantForAccessibility='no-hide-descendants'
        >
          {row}
        </View>
      </Touchable>
    )
  }

  const el = (
    <Flex style={editing && styles.item}>
      {!!editing && (
        <View style={styles.icon}>
          <Iconfont
            name={isActive ? 'md-radio-button-on' : 'md-radio-button-off'}
            color={isActive ? _.colorBid : _.colorTinygrailText}
          />
        </View>
      )}
      <Flex.Item pointerEvents={editing ? 'none' : undefined}>
        <TinygrailItem style={editing && styles.edit} {...rowProps} />
      </Flex.Item>
    </Flex>
  )

  if (editing) {
    return <Touchable onPress={() => $.toggleEditingId(id, state)}>{el}</Touchable>
  }

  return el
}

export default observer(ItemEdit)
