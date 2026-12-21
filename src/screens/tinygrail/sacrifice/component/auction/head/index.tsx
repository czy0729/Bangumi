/*
 * @Author: czy0729
 * @Date: 2024-03-07 20:42:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:00:00
 *
 * 竞拍底价及数量快捷填入
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { useStore } from '@stores'
import { feedback, formatNumber, stl, toFixed } from '@utils'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Head() {
  const { $ } = useStore<Ctx>()
  const { price = 0, amount } = $.valhallChara
  const styles = memoStyles()
  return (
    <View style={styles.chips}>
      <Touchable
        style={stl(styles.link, styles.touch)}
        disabled={!price}
        onPress={() => {
          if (price) {
            $.changeAuctionPrice(toFixed(price + 0.1, 2))
            feedback(true)
          }
        }}
      >
        <View style={styles.chipRow}>
          <Text style={styles.secondary} size={12}>
            底价
          </Text>
          <Text style={styles.value} size={13} bold>
            ₵{price ? toFixed(price + 0.01, 2) : '-'}
          </Text>
          {!!price && (
            <Text style={styles.secondary} size={11}>
              填入 {toFixed(price + 0.1, 2)}
            </Text>
          )}
        </View>
      </Touchable>
      <Touchable
        style={stl(styles.link, styles.touch)}
        disabled={!amount}
        onPress={() => {
          if (amount) {
            $.changeAuctionAmount(amount)
            feedback(true)
          }
        }}
      >
        <View style={styles.chipRow}>
          <Text style={styles.secondary} size={12}>
            可拍
          </Text>
          <Text style={styles.value} size={13} bold>
            {amount ? `${formatNumber(amount, 0)} 股` : '-'}
          </Text>
        </View>
      </Touchable>
    </View>
  )
}

export default observer(Head)