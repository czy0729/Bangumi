/*
 * @Author: czy0729
 * @Date: 2025-04-21 20:49:49
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 21:30:00
 *
 * 道具日志筛选
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { GrailSegment } from '@tinygrail/ui'
import { ITEMS_DS } from '../../ds'
import { memoStyles } from './styles'

import type { Ctx, ItemsType } from '../../types'

function ItemsFilter() {
  const { $ } = useStore<Ctx>()
  const { itemsType } = $.state
  if (!$.balance._loaded) return null

  const styles = memoStyles()

  return (
    <View style={styles.wrap}>
      <View style={styles.bar}>
        <GrailSegment
          style={styles.segment}
          options={ITEMS_DS}
          value={itemsType}
          size='mini'
          onChange={value => $.onItemsTypeChange(value as ItemsType)}
        />
      </View>
    </View>
  )
}

export default observer(ItemsFilter)
