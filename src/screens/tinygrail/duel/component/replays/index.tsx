/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 07:49:00
 *
 * 近期回放列表
 */
import { useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text, Touchable } from '@components'
import { _ } from '@stores'
import { GrailBadge } from '@tinygrail/ui'
import { formatDuelRecordTime } from '../../utils'
import { OUTCOME } from './ds'
import { memoStyles } from './styles'

import type { Props } from './types'

function Replays({ history, onOpen }: Props) {
  const [expanded, setExpanded] = useState(false)
  if (!history.length) return null
  const styles = memoStyles()
  return (
    <View style={styles.replays}>
      <View style={styles.row}>
        <Text type='tinygrailPlain' size={15} lineHeight={20} bold>
          近期回放
        </Text>
        {history.length > 3 && (
          <Touchable style={styles.link} onPress={() => setExpanded(!expanded)}>
            <Text style={styles.secondary} size={12}>
              {expanded ? '收起' : `全部 ${history.length} 局`}
            </Text>
            <Iconfont
              name={expanded ? 'md-keyboard-arrow-up' : 'md-keyboard-arrow-down'}
              size={16}
              color={styles.secondary.color}
            />
          </Touchable>
        )}
      </View>
      {(expanded ? history : history.slice(0, 3)).map(record => {
        const outcome = OUTCOME[record.result] || OUTCOME['']
        return (
          <Touchable key={record.id} style={styles.record} onPress={() => onOpen(record)}>
            <View style={styles.info}>
              <Flex style={styles.title}>
                <GrailBadge tone={outcome.tone} size={10} lineHeight={16}>
                  {outcome.label}
                </GrailBadge>
                <Text
                  style={_.container.flex}
                  type='tinygrailPlain'
                  size={13}
                  lineHeight={20}
                  bold
                  numberOfLines={1}
                >
                  {record.hero.name || '我方'} vs {record.enemy.name || '对手'}
                </Text>
              </Flex>
              <Text type='tinygrailText' size={11} lineHeight={16}>
                {record.practice ? '免费练习' : '刮刮乐'} · {record.rounds.length} 回合 ·{' '}
                {formatDuelRecordTime(record.time)}
              </Text>
            </View>
            <Iconfont name='md-navigate-next' size={18} color={styles.secondary.color} />
          </Touchable>
        )
      })}
    </View>
  )
}

export default observer(Replays)
