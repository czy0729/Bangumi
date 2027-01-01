/*
 * @Author: czy0729
 * @Date: 2026-12-20 12:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 03:48:00
 *
 * 账号战绩汇总
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { memoStyles } from '../styles'
import { formatDuelRate, summarizeDuelRecords } from '../../../utils'

import type { SummaryProps } from '../types'

function Summary({ records }: SummaryProps) {
  const styles = memoStyles()
  const { rate, wins, draws, losses } = summarizeDuelRecords(records)
  return (
    <View style={styles.summary}>
      {[
        ['胜率', formatDuelRate(rate)],
        ['胜', wins],
        ['平', draws],
        ['负', losses]
      ].map(([label, value]) => (
        <View key={label} style={styles.metric}>
          <Text
            style={styles.number}
            type='tinygrailPlain'
            size={16}
            lineHeight={22}
            numberOfLines={1}
            adjustsFontSizeToFit
            bold
          >
            {value}
          </Text>
          <Text style={styles.secondary} size={11} lineHeight={16}>
            {label}
          </Text>
        </View>
      ))}
    </View>
  )
}

export default observer(Summary)
