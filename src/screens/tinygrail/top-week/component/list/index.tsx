/*
 * @Author: czy0729
 * @Date: 2025-07-27 05:06:53
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 13:00:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { _, useStore } from '@stores'
import TinygrailScrollView from '@tinygrail/_/scroll-view'
import Item from '../item'
import { styles } from './styles'

import type { TinygrailTopWeekHistoryItem, TinygrailTopWeekItem } from '@types'
import type { Ctx } from '../../types'

/** 每周萌王列表 */
function List() {
  const { $ } = useStore<Ctx>()

  const list = $.list
  const history = !!$.state.prev
  const lg = list.slice(0, 1)
  const md = list.slice(1, 3)
  const sm = list.slice(3)

  const coverOf = (item: TinygrailTopWeekItem | TinygrailTopWeekHistoryItem) =>
    item.cover || $.state.covers[item.id] || item.avatar || ''

  return (
    <TinygrailScrollView contentContainerStyle={_.container.bottom} onRefresh={$.headerRefresh}>
      <Flex wrap='wrap'>
        {!!lg?.length && (
          <View style={styles.lg}>
            <Item {...lg[0]} cover={coverOf(lg[0])} history={history} key={lg[0].id} />
          </View>
        )}
        {!!md?.length &&
          md.map(item => (
            <View key={item.id} style={styles.md}>
              <Item {...item} cover={coverOf(item)} history={history} />
            </View>
          ))}
        {!!sm?.length &&
          sm.map(item => (
            <View key={item.id} style={styles.sm}>
              <Item {...item} cover={coverOf(item)} history={history} />
            </View>
          ))}
      </Flex>
    </TinygrailScrollView>
  )
}

export default observer(List)