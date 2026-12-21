/*
 * @Author: czy0729
 * @Date: 2024-03-08 02:06:02
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:00:00
 *
 * 上周竞拍公示与参考价格
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { useStore } from '@stores'
import { formatNumber, stl, toFixed } from '@utils'
import { GrailSort } from '@tinygrail/ui'
import { AUCTIONS_SORT_DS } from '../../../ds'
import { memoStyles } from './styles'

import type { AuctionSummary, Ctx } from '../../../types'

function LastWeek({ total, count, amount, avg, median, current }: AuctionSummary) {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { auctionsSort } = $.state
  if (!total) {
    return (
      <View style={styles.empty}>
        <Text style={styles.hint} size={13} align='center'>
          {$.auctionList._loaded ? '上周没有竞拍记录' : '正在读取公示…'}
        </Text>
      </View>
    )
  }
  return (
    <View style={styles.head}>
      <View style={styles.between}>
        <Text type='tinygrailPlain' size={16} bold>
          上周公示
        </Text>
        <GrailSort data={AUCTIONS_SORT_DS} value={auctionsSort} onSelect={$.selectAuctionsSort} />
      </View>
      <Text style={styles.secondary} size={12}>
        {total} 人竞拍 · {count} 人成交 · {formatNumber(amount, 0)} 股
      </Text>
      <View style={styles.metrics}>
        {Object.entries({ 均价: avg, 中位价: median, 本周均价: current }).map(([label, value]) =>
          label === '本周均价' && !current ? null : (
            <View style={stl(styles.field, styles.metric)} key={label}>
              <Text style={styles.secondary} size={11}>
                {label}
              </Text>
              <Text type='tinygrailPlain' size={14} bold>
                ₵{toFixed(value, 2)}
              </Text>
            </View>
          )
        )}
      </View>
    </View>
  )
}

export default observer(LastWeek)