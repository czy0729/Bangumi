/*
 * @Author: czy0729
 * @Date: 2024-03-08 02:49:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:30:00
 *
 * 竞拍结果与参考价格位置
 */
import { FlatList, View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { useStore } from '@stores'
import { decimal, formatNumber, info, stl } from '@utils'
import { useMount } from '@utils/hooks'
import { useAssetRefresh } from './hooks'
import LastWeek from '../last-week'
import { memoStyles } from './styles'

import type { ReactNode } from 'react'
import type { AuctionSummary, Ctx } from '../../../types'

type Props = AuctionSummary &
  Pick<Ctx['$']['auctionList'], 'list'> & {
    header?: ReactNode
  }

function List({ header, list, total, count, amount, avg, median, current }: Props) {
  const { $ } = useStore<Ctx>()
  useMount(() => {
    $.fetchAuctionList()
    $.fetchTopWeek()
  })
  const styles = memoStyles()
  const { auctionsSort } = $.state
  let avgIndex = -1
  let medianIndex = -1
  let currentIndex = -1
  if (auctionsSort === '出价') {
    if (avg) avgIndex = list.findIndex(item => item.price <= avg)
    if (median) medianIndex = list.findIndex(item => item.price <= median)
    if (current) currentIndex = list.findIndex(item => item.price <= current)
  }
  const refresh = useAssetRefresh(() =>
    Promise.allSettled([$.fetchAuctionList(), $.fetchTopWeek()])
  )
  return (
    <FlatList
      {...refresh}
      data={list}
      initialNumToRender={14}
      maxToRenderPerBatch={8}
      windowSize={5}
      contentContainerStyle={stl(styles.column, styles.content)}
      ListHeaderComponent={
        <>
          {header}
          <LastWeek
            total={total}
            count={count}
            amount={amount}
            avg={avg}
            median={median}
            current={current}
          />
        </>
      }
      keyExtractor={(item, index) => `${item.name}|${item.time}|${index}`}
      renderItem={({ item, index }) => {
        const isSuccess = item.state === 1
        return (
          <View style={styles.item}>
            <View style={styles.row}>
              <View style={styles.fill}>
                <Text type='tinygrailPlain' size={14} bold numberOfLines={1}>
                  {item.nickname}
                </Text>
                <Text style={styles.secondary} size={12}>
                  {item.time}
                </Text>
              </View>
              <Touchable
                style={styles.price}
                onPress={() => info(`₵${decimal(item.price * item.amount)}`, 1.5)}
              >
                <Text type='tinygrailPlain' size={14} align='right' bold>
                  ₵{formatNumber(item.price)}
                </Text>
                <Text style={styles.secondary} size={12} align='right'>
                  {formatNumber(item.amount, 0)} 股
                </Text>
              </Touchable>
              <Text type={isSuccess ? 'bid' : 'ask'} size={13} bold>
                {isSuccess ? '成功' : '失败'}
              </Text>
            </View>
            {isSuccess && auctionsSort === '出价' && (
              <View style={styles.progress}>
                <View
                  style={stl(styles.progressBar, {
                    width: `${Math.max(0.03, item.amount / (amount || 10000)) * 100}%` as const
                  })}
                />
              </View>
            )}
            {(avgIndex === index || medianIndex === index || currentIndex === index) && (
              <View style={styles.badge}>
                {avgIndex === index && (
                  <Text style={styles.accent} size={12} bold>
                    均价
                  </Text>
                )}
                {medianIndex === index && (
                  <Text style={styles.accent} size={12} bold>
                    中位价
                  </Text>
                )}
                {currentIndex === index && (
                  <Text style={styles.accent} size={12} bold>
                    本周均价
                  </Text>
                )}
              </View>
            )}
          </View>
        )
      }}
    />
  )
}

export default observer(List)