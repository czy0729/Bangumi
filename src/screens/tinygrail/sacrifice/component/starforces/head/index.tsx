/*
 * @Author: czy0729
 * @Date: 2024-03-07 17:20:49
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:00:00
 *
 * 通天塔标题
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { useStore } from '@stores'
import { formatNumber } from '@utils'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Head() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  return (
    <View style={styles.between}>
      <Text style={styles.secondary} size={12} lineHeight={18}>
        消耗固定资产，灌注星之力
      </Text>
      <Text style={styles.number} type='tinygrailPlain' size={13} bold>
        星之力 +{formatNumber($.starForces, 0)}
      </Text>
    </View>
  )
}

export default observer(Head)