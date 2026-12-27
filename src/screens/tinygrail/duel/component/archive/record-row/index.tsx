/*
 * @Author: czy0729
 * @Date: 2026-12-20 12:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:30:00
 *
 * 账号对局记录行
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { RADIUS, TempleCover } from '@tinygrail/ui'
import { RESULTS } from '../ds'
import { memoStyles } from '../styles'
import { formatDuelRecordTime, getDuelOutcomeResult } from '../../../utils'
import HeroMeta from '../hero-meta'

import type { DuelRankingHero } from '../../../types'
import type { RecordRowProps } from '../types'

function RecordSide({ hero, right }: { hero: DuelRankingHero; right?: boolean }) {
  const styles = memoStyles()
  const align = right ? 'right' : 'left'
  return (
    <View style={stl(styles.side, right && styles.right)}>
      <View style={stl(styles.identity, right && styles.reverse)}>
        <TempleCover
          cover={hero.Icon}
          width={40}
          height={54}
          size={150}
          radius={RADIUS.sm}
          imageViewer={false}
          fallback={<Text type='tinygrailText'>{hero.Name?.slice(0, 1) || '—'}</Text>}
        />
        <View style={styles.info}>
          <Text type='tinygrailPlain' size={14} bold align={align} numberOfLines={2}>
            {hero.Name || (right ? '对手' : '我方')}
          </Text>
          <Text type='tinygrailText' size={11} align={align} numberOfLines={1}>
            {hero.Player?.Nickname || '未知玩家'}
          </Text>
        </View>
      </View>
      <HeroMeta hero={hero} />
    </View>
  )
}

function RecordRow({ item }: RecordRowProps) {
  const styles = memoStyles()
  const mine = item.sides?.[0]
  const rival = item.sides?.[1]
  if (!mine || !rival) return null
  const result = getDuelOutcomeResult(item.outcome)
  const color =
    result === 'win' ? _.colorBid : result === 'lose' ? _.colorAsk : _.colorTinygrailText
  const label = item.challenge
    ? '主动挑战'
    : item.attempt
    ? `匹配第 ${item.attempt} 局`
    : '自由练习'
  const details = [
    label,
    item.drops && `降 ${item.drops} 档`,
    item.mode || '托管',
    `${item.rounds?.length || 0} 回合`,
    item.ranked === false ? '不计榜' : item.ranked && '计榜'
  ]
  return (
    <View style={styles.record}>
      <View style={styles.versus}>
        <RecordSide hero={mine} />
        <View style={styles.score}>
          <Text style={stl({ color })} size={13} bold>
            {RESULTS[result]}
          </Text>
          <Text type='tinygrailPlain' size={16} bold>
            {mine.hp ?? 0} : {rival.hp ?? 0}
          </Text>
        </View>
        <RecordSide hero={rival} right />
      </View>
      <Text style={styles.details} type='tinygrailText' size={11} align='center'>
        {formatDuelRecordTime(item.time)} · {details.filter(Boolean).join(' · ')}
      </Text>
    </View>
  )
}

export default observer(RecordRow)
