/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 04:08:00
 *
 * 圣殿对战奖励明细
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { desc, formatNumber, stl, toFixed } from '@utils'
import { GrailAvatar, GrailBadge, GrailBar, Level, ROW_AVATAR_SIZE } from '@tinygrail/ui'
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
      <Flex style={styles.heading} justify='between' wrap='wrap'>
        <Flex style={styles.title}>
          <Text type='tinygrailPlain' size={15} lineHeight={22} bold>
            奖励明细
          </Text>
          <GrailBadge tone='share' size={10} lineHeight={16}>
            全部保留
          </GrailBadge>
        </Flex>
        <Text style={styles.secondary} size={12} lineHeight={18}>
          {list.length} 角色 · {held} 股
        </Text>
      </Flex>
      {list.map((item, index) => {
        const amount = Number(item.Amount) || 0
        const price = Number(item.CurrentPrice) || 0
        const value = price * amount
        const name = item.Name || `#${item.Id}`
        return (
          <Flex key={`${item.Id ?? 'item'}-${index}`} style={styles.row}>
            <GrailAvatar icon={item.Cover} name={name} size={ROW_AVATAR_SIZE} />
            <Flex.Item>
              <Flex style={styles.line}>
                <Text
                  style={styles.name}
                  type='tinygrailPlain'
                  size={getDuelNameSize(name, 14, 12)}
                  lineHeight={20}
                  bold
                  numberOfLines={1}
                >
                  {name}
                </Text>
                <Level value={item.Level} />
              </Flex>
              <Flex style={styles.line} wrap='wrap'>
                <Text style={styles.secondary} size={12} lineHeight={18}>
                  ₵{toFixed(price)}
                </Text>
                <GrailBadge tone='share' size={10} lineHeight={16}>
                  {amount} 股
                </GrailBadge>
              </Flex>
            </Flex.Item>
            <View style={styles.value}>
              <Text
                style={styles.number}
                type='tinygrailPlain'
                size={15}
                lineHeight={22}
                bold
                align='right'
              >
                ₵{formatNumber(value)}
              </Text>
              {total > 0 && list.length > 1 && (
                <GrailBar
                  style={styles.bar}
                  percent={(value / total) * 100}
                  color={styles.accent.color}
                />
              )}
            </View>
          </Flex>
        )
      })}
      <View style={styles.summary}>
        <Flex style={styles.heading} justify='between' wrap='wrap'>
          <Text style={styles.secondary} size={12} lineHeight={18}>
            合计价值
          </Text>
          <Text style={styles.number} type='tinygrailPlain' size={16} lineHeight={22} bold>
            ₵{formatNumber(total)}
          </Text>
        </Flex>
        <Flex style={styles.heading} justify='between' wrap='wrap'>
          <Text style={styles.secondary} size={12} lineHeight={18}>
            消耗 ₵{formatNumber(fee)}
          </Text>
          <Flex style={styles.line}>
            <Text style={styles.secondary} size={12} lineHeight={18}>
              净变化
            </Text>
            <Text
              style={stl(styles.number, net > 0 && styles.gain, net < 0 && styles.loss)}
              type='tinygrailPlain'
              size={13}
              lineHeight={18}
              bold
            >
              ₵{formatNumber(net)}
            </Text>
          </Flex>
        </Flex>
      </View>
    </View>
  )
}

export default observer(Receipt)
