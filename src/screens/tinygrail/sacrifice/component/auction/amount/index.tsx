/*
 * @Author: czy0729
 * @Date: 2024-03-07 21:08:30
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 21:00:00
 *
 * 竞拍单价、数量与最近委托
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Input, Text } from '@components'
import { Popover } from '@_'
import { tinygrailStore, useStore } from '@stores'
import { formatNumber, lastDate, stl } from '@utils'
import { useMount } from '@utils/hooks'
import { COUNT_DS } from '../ds'
import Stepper from '../../stepper'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Amount() {
  const { $ } = useStore<Ctx>()
  useMount(() => {
    $.fetchQueueUnique([$.fetchAssets, $.fetchValhallChara, $.fetchAuctionStatus, $.fetchTopWeek])
  })
  const styles = memoStyles()
  const { auctionAmount, lastAuction } = $.state
  return (
    <>
      <View style={styles.fields}>
        <View style={styles.price}>
          <Text type='tinygrailPlain' size={13} bold>
            出价（₵）
          </Text>
          <Stepper style={styles.inputWrap} />
        </View>
        <View style={styles.quantity}>
          <Text type='tinygrailPlain' size={13} bold>
            数量（股）
          </Text>
          <View style={styles.inputWrap}>
            <View style={styles.fill}>
              <Input
                style={stl(styles.input, styles.input)}
                keyboardType='numeric'
                value={String(auctionAmount)}
                clearButtonMode='never'
                returnKeyType='done'
                returnKeyLabel='竞拍'
                onChangeText={$.changeAuctionAmount}
                onSubmitEditing={() => {
                  if (tinygrailStore.checkAuth()) $.doAuction()
                }}
              />
            </View>
            <Popover data={COUNT_DS} onSelect={$.changeAuctionAmountByMenu}>
              <View style={styles.link}>
                <Iconfont name='md-keyboard-arrow-down' size={18} color={styles.secondary.color} />
              </View>
            </Popover>
          </View>
        </View>
      </View>
      {!!lastAuction.time && (
        <Text style={styles.hint} size={12} lineHeight={18}>
          最近竞拍 ₵{lastAuction.price} · {formatNumber(lastAuction.amount, 0)} 股 ·{' '}
          {lastDate(lastAuction.time)}
        </Text>
      )}
    </>
  )
}

export default observer(Amount)
