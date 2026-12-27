/*
 * @Author: czy0729
 * @Date: 2023-03-13 02:53:01
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:50:00
 *
 * 分区条目渲染
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { _, useStore } from '@stores'
import { cnjp } from '@utils'
import { getBroadcastNow, getItemTime, getTime } from '../../utils'
import ItemGrid from './item-grid'
import ItemLine from './item-line'
import Line from './line'

import type { Ctx } from '../../types'
import type { ItemView, Props } from './types'

function Item({ item, hideTimeline }: Props) {
  const { $ } = useStore<Ctx>()

  const items = item.items
  const { weekday, time: current } = getBroadcastNow($.state.lateNight)
  const linePosition = !hideTimeline && item.weekday.id === weekday
  let renderLine = false

  return (
    <Flex wrap='wrap' align='start'>
      {items.map((item, index) => {
        const prevItem = items[index - 1]
        const prevTime = prevItem ? getTime(prevItem, prevItem.id) : ''

        const time = getItemTime(item, index, items)
        const passProps: ItemView = {
          subjectId: item.id,
          images: item.images,
          name: cnjp(item.name_cn, item.name),
          desc: cnjp(item.name, item.name_cn),
          rank: item.rank,
          score: item.rating?.score,
          total: item.rating?.total,
          time,
          prevTime,
          index: item.index
        }

        if (!$.isList) return <ItemGrid key={item.id} {...passProps} />

        // 当前时间在番组播放之前
        if (linePosition && !renderLine && (time === '2359' || time > current)) {
          renderLine = true
          return (
            <View key={item.id} style={_.container.block}>
              <Line time={current} />
              <ItemLine {...passProps} />
            </View>
          )
        }

        // 当前时间之后已没有未播放番组
        if (linePosition && !renderLine && index === items.length - 1) {
          return (
            <View key={item.id} style={_.container.block}>
              <ItemLine {...passProps} />
              <Line time={current} />
            </View>
          )
        }

        return <ItemLine key={item.id} {...passProps} />
      })}
    </Flex>
  )
}

export default observer(Item)
