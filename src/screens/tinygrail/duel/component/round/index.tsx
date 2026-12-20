/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:30:00
 *
 * 单回合出牌与结算
 */
import { Animated, View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Image, Text } from '@components'
import { _ } from '@stores'
import { stl, tinygrailOSS } from '@utils'
import { getLaneFlow, getLaneInfo, getMoveColor, getPlayerSummary, MOVE_INFO } from '../../utils'
import MoveIcon from '../move-icon'
import { ACTION_AVATAR_SIZE, memoStyles } from './styles'

import type { ActionItemProps, Props, StatsProps } from './types'

function ActionItem({ action, enemy }: ActionItemProps) {
  const styles = memoStyles()
  if (!action) return <View style={_.container.flex} />
  const color = getMoveColor(action.move)
  return (
    <View style={stl(styles.action, enemy && styles.reverse)}>
      {!!action.icon && (
        <Image
          src={tinygrailOSS(action.icon, 120)}
          size={ACTION_AVATAR_SIZE}
          height={ACTION_AVATAR_SIZE}
          radius={7}
          skeletonType='tinygrail'
        />
      )}
      <View style={_.container.flex}>
        <View style={stl(styles.move, enemy && styles.reverse)}>
          <MoveIcon move={action.move} size={14} color={color} />
          <Text style={stl({ color })} size={13} bold>
            {MOVE_INFO[action.move]?.label || '—'}
          </Text>
          <Text type='tinygrailPlain' size={14} bold>
            {action.power}
          </Text>
        </View>
        <Text
          style={styles.name}
          type='tinygrailText'
          size={11}
          numberOfLines={1}
          align={enemy ? 'right' : 'left'}
        >
          {action.name || '—'}
        </Text>
      </View>
    </View>
  )
}

function Stats({ player, history }: StatsProps) {
  const styles = memoStyles()
  if (!player) return <View style={_.container.flex} />
  const { attack, heal, shield, damage } = getPlayerSummary(player)
  return (
    <View style={styles.stats}>
      <Text style={stl({ color: damage > 0 ? _.colorAsk : _.colorTinygrailPlain })} size={21} bold>
        {damage ? `−${damage}` : '0'}
      </Text>
      <Text type='tinygrailText' size={11}>
        受到伤害
      </Text>
      <Text style={styles.detail} type='tinygrailText' align='center' size={11}>
        攻击 {attack}　盾 {shield}　回复 {heal}
      </Text>
      {history && (
        <Text style={styles.detail} type='tinygrailPlain' size={12} bold>
          HP {player.hp} / {player.max}
        </Text>
      )}
    </View>
  )
}

function Round({ data, progress, lanes, revealing, showTitle }: Props) {
  const styles = memoStyles()
  const left = data.plans[0]?.actions || []
  const right = data.plans[1]?.actions || []
  const count = lanes ?? Math.max(left.length, right.length, data.lanes.length)
  const tags = [
    showTitle && `第 ${data.round} 回合`,
    data.attempt > 1 && `第 ${data.attempt} 局`,
    data.fatigue > 0 && `疲劳 −${data.fatigue}`
  ].filter(Boolean)
  const impact =
    revealing && progress
      ? progress.interpolate({ inputRange: [0.72, 1], outputRange: [0, 1], extrapolate: 'clamp' })
      : null
  return (
    <View style={stl(styles.wrap, showTitle && styles.section)}>
      {!!tags.length && (
        <Text style={styles.tags} type='tinygrailText' size={13} bold align='center'>
          {tags.join('  ·  ')}
        </Text>
      )}
      {Array.from({ length: count }, (_item, index) => {
        const mine = left[index]
        const enemy = right[index]
        const lane = getLaneInfo(data.lanes[index])
        const flow = getLaneFlow(lane, mine?.move, enemy?.move)
        const color = getMoveColor(lane.from ?? -1)
        const reveal =
          revealing && progress
            ? progress.interpolate({
                inputRange: [index / (count + 1), (index + 2) / (count + 1)],
                outputRange: [0, 1],
                extrapolate: 'clamp'
              })
            : null
        return (
          <Animated.View
            key={index}
            style={stl(
              styles.row,
              reveal && {
                opacity: reveal,
                transform: [
                  { translateY: reveal.interpolate({ inputRange: [0, 1], outputRange: [9, 0] }) }
                ]
              }
            )}
          >
            <ActionItem action={mine} />
            <View style={styles.lane}>
              {flow ? (
                <Iconfont
                  name={flow.enemyWins ? 'md-navigate-before' : 'md-navigate-next'}
                  size={24}
                  color={color}
                />
              ) : lane.title === '同招' ? (
                <Text type='tinygrailText' size={17} bold>
                  ＝
                </Text>
              ) : null}
              <Text style={stl({ color })} size={11} bold align='center' numberOfLines={2}>
                {lane.title}
              </Text>
            </View>
            <ActionItem action={enemy} enemy />
          </Animated.View>
        )
      })}
      <Animated.View
        style={stl(
          styles.summary,
          impact && {
            opacity: impact,
            transform: [
              { translateY: impact.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }
            ]
          }
        )}
      >
        <Stats player={data.players[0]} history={!progress} />
        <View style={styles.divider} />
        <Stats player={data.players[1]} history={!progress} />
      </Animated.View>
    </View>
  )
}

export default observer(Round)
