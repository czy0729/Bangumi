/*
 * @Author: czy0729
 * @Date: 2024-03-08 17:38:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 董事会奖池与排序
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { useStore } from '@stores'
import { formatNumber, stl } from '@utils'
import { GrailSort } from '@tinygrail/ui'
import { USERS_SORT_DS } from '../../../ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Head() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { usersSort } = $.state
  return (
    <View style={styles.bar}>
      {!!$.charaPool && (
        <View style={styles.pool}>
          <Text style={styles.secondary} size={11} lineHeight={16}>
            彩票奖池
          </Text>
          <Text
            style={stl(styles.accent, styles.number)}
            size={15}
            lineHeight={18}
            bold
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatNumber(Number($.charaPool), 0)}
          </Text>
        </View>
      )}
      <View style={styles.sort}>
        <GrailSort
          style={styles.chip}
          data={USERS_SORT_DS}
          value={usersSort}
          onSelect={$.selectUsersSort}
        />
      </View>
    </View>
  )
}

export default observer(Head)
