/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:30:00
 *
 * 近期回放列表
 */
import { useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Text, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { getDuelLinkColor } from '../../ds'
import { formatDuelRecordTime } from '../../utils'
import { OUTCOME } from './ds'
import { memoStyles } from './styles'

import type { Props } from './types'

function Replays({ history, onOpen }: Props) {
  const styles = memoStyles()
  const [expanded, setExpanded] = useState(false)
  if (!history.length) return null
  return (
    <View style={styles.replays}>
      <View style={styles.row}>
        <Text type='tinygrailPlain' size={15} bold>
          近期回放
        </Text>
        {history.length > 3 && (
          <Touchable style={styles.link} onPress={() => setExpanded(!expanded)}>
            <Text style={styles.accent} size={12}>
              {expanded ? '收起' : `全部 ${history.length} 局`}
            </Text>
            <Iconfont
              name={expanded ? 'md-keyboard-arrow-up' : 'md-keyboard-arrow-down'}
              size={16}
              color={getDuelLinkColor()}
            />
          </Touchable>
        )}
      </View>
      {(expanded ? history : history.slice(0, 3)).map(record => (
        <Touchable key={record.id} style={styles.record} onPress={() => onOpen(record)}>
          <Text
            style={stl({
              color:
                record.result === 'win'
                  ? _.colorBid
                  : record.result === 'lose'
                  ? _.colorAsk
                  : _.colorTinygrailText
            })}
            size={16}
            bold
          >
            {OUTCOME[record.result]}
          </Text>
          <View style={_.container.flex}>
            <Text type='tinygrailPlain' size={13} numberOfLines={1}>
              {record.hero.name || '我方'} vs {record.enemy.name || '对手'}
            </Text>
            <Text style={_.mt.xs} type='tinygrailText' size={11}>
              {record.practice ? '免费练习' : '刮刮乐'} · {record.rounds.length} 回合 ·{' '}
              {formatDuelRecordTime(record.time)}
            </Text>
          </View>
          <View style={styles.more}>
            <Text style={styles.accent} size={12}>
              回放
            </Text>
            <Iconfont name='md-navigate-next' size={16} color={getDuelLinkColor()} />
          </View>
        </Touchable>
      ))}
    </View>
  )
}

export default observer(Replays)
