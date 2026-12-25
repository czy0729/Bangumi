/*
 * @Author: czy0729
 * @Date: 2019-08-25 19:51:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 16:30:00
 *
 * 番市首富榜单卡片
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { _, userStore, useStore } from '@stores'
import TinygrailAvatar from '@tinygrail/_/avatar'
import { COLOR_SECTION, FundGlow, GrailWealthBar, Rank, ROW_AVATAR_SIZE } from '@tinygrail/ui'
import { compactAmount, percent, wealthParts, liquidParts } from '../../utils'
import Movement from '../movement'
import { EVENT } from './ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'
import type { WealthMetric } from '../../utils'
import type { ItemProps } from './types'

function Item({ item, rank, tabKey, updated, funds, max }: ItemProps) {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const isDividend = tabKey === 'dividend'
  const isLiquid = tabKey === 'liquid'
  const mode: WealthMetric = isDividend ? 'dividend' : 'assets'

  const parts = isLiquid ? liquidParts(item) : wealthParts(mode, item)
  const mainValue = isLiquid
    ? item.balance + item.frozen
    : isDividend
      ? item.share
      : item.assets
  const secondaryLabel = isDividend ? '资产' : isLiquid ? '占比' : '股息'
  const secondaryText = isLiquid
    ? percent(mainValue, item.assets)
    : `₵${compactAmount(isDividend ? item.assets : item.share)}`
  const isMe = !!userStore.myId && String(userStore.myId) === String(item.userId)

  return (
    <View style={styles.cell}>
      <View style={styles.card}>
        {isMe && <FundGlow color={_.select(...COLOR_SECTION.blue)} />}
        <TinygrailAvatar
          navigation={navigation}
          src={item.avatar}
          size={ROW_AVATAR_SIZE}
          userId={item.userId}
          name={item.nickname}
          last={$.lastActive(item.userId)}
          event={EVENT}
        />
        <Touchable
          style={styles.body}
          onPress={() => $.openDetail(item, mode, updated, funds)}
        >
          <View style={styles.line}>
            <View style={styles.title}>
              <Rank value={rank} />
              <Text
                style={styles.name}
                type='tinygrailPlain'
                size={14}
                lineHeight={20}
                bold
                numberOfLines={1}
              >
                {item.nickname || item.userId}
              </Text>
              {isMe && (
                <Text style={styles.meTag} size={11} lineHeight={15} bold>
                  我
                </Text>
              )}
              {rank > 0 && item.assetRank > 0 && (
                <Movement
                  style={styles.tag}
                  base={tabKey === 'assets' ? item.lastIndex : item.assetRank}
                  rank={rank}
                />
              )}
            </View>
            <Text
              style={styles.amount}
              type='tinygrailPlain'
              size={16}
              lineHeight={22}
              bold
              numberOfLines={1}
            >
              ₵{compactAmount(mainValue)}
            </Text>
          </View>
          <View style={styles.line}>
            <GrailWealthBar
              style={styles.bar}
              parts={parts.map(part => ({ key: part.key, value: part.value, color: part.color }))}
              total={mainValue}
              max={max}
            />
            <View style={styles.secondary}>
              <Text style={styles.secondaryLabel} size={11} lineHeight={16} numberOfLines={1}>
                {secondaryLabel}
              </Text>
              <Text style={styles.secondaryValue} size={12} lineHeight={16} numberOfLines={1}>
                {secondaryText}
              </Text>
            </View>
          </View>
        </Touchable>
      </View>
    </View>
  )
}

export default observer(Item)
