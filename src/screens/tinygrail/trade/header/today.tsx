/*
 * @Author: czy0729
 * @Date: 2019-09-02 15:09:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2024-11-20 11:58:55
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { _, useStore } from '@stores'
import { date, getTimestamp, toFixed } from '@utils'

import type { Ctx } from '../types'

function Today() {
  const { $ } = useStore<Ctx>()

  let high: number | null = null
  let low: number | null = null
  let amount = 0

  // 筛选出今天的交易数据, 并计算高, 低, 量
  const d = date('Y-m-d', getTimestamp())
  $.kline.data
    .filter((item, index) => index !== 0 && item.time.includes(d)) // 要排除第一个数据，因为有ico的量
    .forEach(item => {
      if (high === null || item.high > high) high = item.high
      if (low === null || item.low < low) low = item.low
      amount += item.amount
    })

  return (
    <View style={styles.today}>
      <Flex justify='between'>
        <Text type='tinygrailText' size={13}>
          高
        </Text>
        <Text style={styles.value} type='tinygrailPlain' align='right' size={13}>
          {high === null ? '-' : toFixed(high, 2)}
        </Text>
      </Flex>
      <Flex style={_.mt.sm} justify='between'>
        <Text type='tinygrailText' size={13}>
          低
        </Text>
        <Text style={styles.value} type='tinygrailPlain' align='right' size={13}>
          {low === null ? '-' : toFixed(low, 2)}
        </Text>
      </Flex>
      <Flex style={_.mt.sm} justify='between'>
        <Text type='tinygrailText' size={13}>
          量
        </Text>
        <Text style={styles.value} type='tinygrailPlain' align='right' size={13}>
          {amount}
        </Text>
      </Flex>
    </View>
  )
}

export default observer(Today)

const styles = _.create({
  today: {
    marginLeft: _.sm,
    marginBottom: 4
  },
  value: {
    minWidth: 24,
    marginLeft: _.md
  }
})
