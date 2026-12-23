/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 董事会成员项
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { useStore } from '@stores'
import { formatNumber, getTimestamp, lastDate, stl, toFixed } from '@utils'
import TinygrailAvatar from '@tinygrail/_/avatar'
import TinygrailRank from '@tinygrail/_/rank'
import { BADGE } from '@tinygrail/ui'
import { EVENT } from '../ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'
import type { Props } from './types'

function Item({ member, index, total, recent, hash }: Props) {
  const { navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const showBalance = member.balance > 0 && (index < 3 || (!!hash && member.name === hash))
  const ratio = showBalance && total ? (member.balance / total) * 100 : 0
  return (
    <View style={styles.member}>
      <View>
        <TinygrailAvatar
          navigation={navigation}
          src={member.avatar}
          size={32}
          userId={member.name}
          name={member.nickName}
          last={member.lastActiveDate}
          event={EVENT}
        />
        <View style={stl(styles.serial, index < 3 && styles.podium)} pointerEvents='none'>
          <Text
            style={index < 3 ? styles.accent : styles.secondary}
            size={BADGE.size}
            lineHeight={BADGE.lineHeight}
            bold
          >
            {index + 1}
          </Text>
        </View>
      </View>
      <View style={styles.detail}>
        <View style={styles.name}>
          <Text type='tinygrailPlain' size={13} bold shrink numberOfLines={1}>
            {member.nickName}
          </Text>
          <TinygrailRank value={member.lastIndex} />
        </View>
        {showBalance && (
          <View style={styles.values}>
            <Text
              style={styles.number}
              type='tinygrailPlain'
              size={12}
              shrink
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              +{formatNumber(member.balance, 0)}
            </Text>
            {!!ratio && (
              <Text style={stl(styles.number, styles.secondary)} size={11}>
                {toFixed(ratio, 2)}%
              </Text>
            )}
          </View>
        )}
        {recent && !!member.lastActiveDate && (
          <Text style={styles.secondary} size={11} numberOfLines={1}>
            {lastDate(getTimestamp(member.lastActiveDate))}
          </Text>
        )}
        {!recent && !!ratio && (
          <View style={styles.track}>
            <View style={stl(styles.bar, { width: `${Math.min(100, ratio)}%` as const })} />
          </View>
        )}
      </View>
    </View>
  )
}

export default observer(Item)
