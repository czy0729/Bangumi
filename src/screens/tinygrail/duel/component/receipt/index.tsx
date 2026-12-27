/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:30:00
 *
 * 领奖奖励明细
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { desc, formatNumber, toFixed } from '@utils'
import { GrailAvatar, Level } from '@tinygrail/ui'
import { getDuelNameSize } from '../../utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function Receipt({ bonus, fee, held, net }: Props) {
  const styles = memoStyles()
  const list = bonus
    .slice()
    .sort((a, b) => desc(Number(a.CurrentPrice) || 0, Number(b.CurrentPrice) || 0))
  const total = list.reduce(
    (sum, item) => sum + (Number(item.Amount) || 0) * (Number(item.CurrentPrice) || 0),
    0
  )

  return (
    <View style={styles.wrap}>
      <Text type='tinygrailPlain' size={12} bold>
        奖励明细（全部保留）
      </Text>
      {list.map((item, index) => {
        const amount = Number(item.Amount) || 0
        const price = Number(item.CurrentPrice) || 0
        const name = item.Name || `#${item.Id}`
        const nameSize = getDuelNameSize(name, 12, 10)
        return (
          <View key={`${item.Id ?? 'item'}-${index}`} style={styles.row}>
            <GrailAvatar icon={item.Cover} name={name} size={32} />
            <View style={styles.info}>
              <View style={styles.nameRow}>
                <Text
                  style={styles.name}
                  type='tinygrailPlain'
                  size={nameSize}
                  bold
                  numberOfLines={1}
                >
                  {name}
                </Text>
                <Level style={styles.level} value={item.Level} size={10} lineHeight={10} />
              </View>
              <Text type='tinygrailText' size={10}>
                ₵{toFixed(price)} × {amount}
              </Text>
            </View>
            <Text style={styles.value} type='tinygrailPlain' size={12} bold align='right'>
              ₵{formatNumber(price * amount)}
            </Text>
          </View>
        )
      })}
      <View style={styles.summary}>
        <Text style={styles.summaryLine} type='tinygrailPlain' size={13} bold>
          合计 {list.length} 角色 · {held} 股 · 价值 ₵{formatNumber(total)}
        </Text>
        <Text style={styles.summaryLine} type='tinygrailText' size={12}>
          消耗 ₵{formatNumber(fee)} · 净变化 ₵{formatNumber(net)}
        </Text>
      </View>
    </View>
  )
}

export default observer(Receipt)
