/*
 * @Author: czy0729
 * @Date: 2020-01-08 15:21:49
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-04-09 09:24:50
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text, Touchable } from '@components'
import { _ } from '@stores'
import { toFixed } from '@utils'
import { t } from '@utils/fetch'
import { useNavigation } from '@utils/hooks'
import { EVENT } from '@constants'
import Rank from '@tinygrail/_/rank'
import { GrailAvatar } from '@tinygrail/ui'
import { calculateRate } from '@tinygrail/_/utils'
import { memoStyles } from './styles'

import type { EventType, TinygrailItem } from '@types'

type Props = Omit<Partial<TinygrailItem>, 'assets'> & {
  assets?: number | { state?: number; sacrifices?: number }
  event?: EventType
  index?: number
  firstAsks?: number
  firstBids?: number
  firstAmount?: number
  mark?: string | number
  isAuctioning?: boolean
}

function Item({
  event = EVENT,
  assets,
  index,
  id,
  name,
  icon,
  bonus,
  level,
  amount,
  current,
  firstAsks,
  firstBids,
  firstAmount,
  rate,
  rank,
  stars,
  mark,
  isAuctioning
}: Props) {
  const navigation = useNavigation()

  const styles = memoStyles()
  const { id: eventId, data: eventData } = event
  const assetsDetail = typeof assets === 'object' ? assets : undefined
  const isAuction = !firstBids && !firstAsks
  const isBids = !!firstBids

  return (
    <Flex style={styles.container} align='start'>
      <View style={_.mt.md}>
        <GrailAvatar
          icon={icon}
          name={name}
          onPress={() => {
            t(eventId, {
              to: 'Mono',
              monoId: id,
              ...eventData
            })

            navigation.push('Mono', {
              monoId: `character/${id}`,
              _name: name
            })
          }}
        />
      </View>
      <Flex.Item>
        <Touchable
          style={styles.item}
          onPress={() => {
            if (isAuction) {
              t(eventId, {
                to: 'TinygrailSacrifice',
                monoId: id,
                ...eventData
              })

              navigation.push('TinygrailSacrifice', {
                monoId: `character/${id}`
              })
              return
            }

            t(eventId, {
              to: 'TinygrailDeal',
              monoId: id,
              ...eventData
            })

            navigation.push('TinygrailDeal', {
              monoId: `character/${id}`,
              type: isBids ? 'ask' : 'bid'
            })
          }}
        >
          <Flex>
            <Flex.Item>
              <Flex>
                <Rank value={rank} />
                <Flex.Item>
                  <Text
                    type='tinygrailPlain'
                    size={name.length > 16 ? 13 : name.length > 13 ? 14 : 15}
                    lineHeight={15}
                    bold
                  >
                    {index + 1}. {name}
                    {!!bonus && (
                      <Text size={12} lineHeight={15} type='warning'>
                        {' '}
                        x{bonus}
                      </Text>
                    )}
                    {Number(level) > 1 && (
                      <Text type='ask' size={12} lineHeight={15}>
                        {' '}
                        lv{level}
                      </Text>
                    )}
                  </Text>
                </Flex.Item>
              </Flex>
              <Text style={_.mt.xs} type='tinygrailText' size={12}>
                {!!amount && (
                  <Text type='warning' size={12} bold>
                    {amount}股
                  </Text>
                )}
                {!!amount && ' / '}
                {!!firstAmount && (
                  <Text type={isBids ? 'bid' : 'ask'} size={12} bold>
                    {isBids && '收'}
                    {firstAmount}股
                  </Text>
                )}
                {assets && (
                  <Text type='bid' size={12}>
                    {assetsDetail?.state || '-'} ({assetsDetail?.sacrifices || '-'})
                  </Text>
                )}
                {assets && ' / '}
                {!!firstAmount && ' / '}₵{toFixed(firstAsks || firstBids || current, 2)} / +
                {toFixed(rate, 1)} ({Number(toFixed(calculateRate(rate, rank, stars), 1))})
              </Text>
            </Flex.Item>
            {isAuctioning && (
              <Text style={_.ml.sm} type='bid'>
                {' '}
                [竞拍中]
              </Text>
            )}
            <Text style={_.ml.md} type='tinygrailPlain' size={16}>
              {mark}
            </Text>
          </Flex>
        </Touchable>
      </Flex.Item>
    </Flex>
  )
}

export default observer(Item)
