/*
 * @Author: czy0729
 * @Date: 2026-12-20 12:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 03:47:00
 *
 * 账号对局记录行
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { GrailBadge, Level, TempleCover } from '@tinygrail/ui'
import { memoStyles } from '../styles'
import { formatDuelRecordTime, getDuelOutcomeResult } from '../../../utils'
import { OUTCOME } from '../../replays/ds'
import HeroMeta from '../hero-meta'

import type { HeroMetaProps, RecordRowProps } from '../types'

function RecordSide({ hero, right }: Pick<HeroMetaProps, 'hero'> & { right?: boolean }) {
  const styles = memoStyles()
  return (
    <View style={styles.side}>
      <TempleCover
        cover={hero.Icon}
        width={84}
        height={112}
        radius={12}
        size={150}
        framed
        level={hero.Tier}
        refine={hero.Refine}
        imageViewer={false}
        fallback={<Text type='tinygrailText'>{hero.Name?.slice(0, 1) || '—'}</Text>}
      />
      <View style={styles.identity}>
        <Flex style={styles.title} justify='center'>
          <Level value={hero.Level} size={10} lineHeight={14} />
          <Text
            style={styles.name}
            type='tinygrailPlain'
            size={14}
            lineHeight={20}
            bold
            numberOfLines={1}
          >
            {hero.Name || (right ? '对手' : '我方')}
          </Text>
        </Flex>
        <HeroMeta hero={hero} centered />
      </View>
    </View>
  )
}

function RecordRow({ item }: RecordRowProps) {
  const mine = item.sides?.[0]
  const rival = item.sides?.[1]
  if (!mine || !rival) return null
  const styles = memoStyles()
  const outcome = OUTCOME[getDuelOutcomeResult(item.outcome)]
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
          <GrailBadge tone={outcome.tone} size={10} lineHeight={16}>
            {outcome.label}
          </GrailBadge>
          <Text
            style={styles.number}
            type='tinygrailPlain'
            size={16}
            lineHeight={22}
            align='center'
            numberOfLines={1}
            adjustsFontSizeToFit
            bold
          >
            {mine.hp ?? 0} : {rival.hp ?? 0}
          </Text>
        </View>
        <RecordSide hero={rival} right />
      </View>
      <View style={styles.details}>
        <Text style={styles.secondary} size={11} lineHeight={16}>
          {details.filter(Boolean).join(' · ')}
        </Text>
        <Text style={styles.secondary} size={11} lineHeight={16}>
          {formatDuelRecordTime(item.time)}
        </Text>
      </View>
    </View>
  )
}

export default observer(RecordRow)
