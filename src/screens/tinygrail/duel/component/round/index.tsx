/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 单回合出牌与结算
 */
import { Animated, View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { COLOR_SECTION, GrailAvatar, GrailBurst, GrailDivider } from '@tinygrail/ui'
import { getLaneFlow, getLaneInfo, getMoveColor, getPlayerSummary, MOVE_INFO } from '../../utils'
import { DEAL, getTiming } from '../battle/timing'
import MoveIcon from '../move-icon'
import { memoStyles } from './styles'

import type { ActionItemProps, Props, StatsProps } from './types'

function ActionItem({ action, enemy, winning }: ActionItemProps) {
  if (!action) return null
  const styles = memoStyles()
  const color = getMoveColor(action.move)
  return (
    <View style={stl(styles.action, enemy && styles.reverse, winning && { borderColor: color })}>
      {winning && (
        <View pointerEvents='none' style={stl(styles.tint, { backgroundColor: color })} />
      )}
      <GrailAvatar icon={action.icon} name={action.name} size={_.window.width < 360 ? 26 : 34} />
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
  if (!player) return <View style={_.container.flex} />
  const styles = memoStyles()
  const { attack, heal, shield, damage } = getPlayerSummary(player)
  return (
    <Flex direction='column' style={styles.stats}>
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
    </Flex>
  )
}

function Round({ data, progress, history = false, showTitle }: Props) {
  const styles = memoStyles()
  const left = data.plans[0]?.actions || []
  const right = data.plans[1]?.actions || []
  const { lanes, gap, impact } = getTiming(data)
  const tags = [
    showTitle && `第 ${data.round} 回合`,
    data.attempt > 1 && `第 ${data.attempt} 局`,
    data.fatigue > 0 && `疲劳 −${data.fatigue}`
  ].filter(Boolean)
  const summary = progress?.interpolate({
    inputRange: [impact, impact + 190],
    outputRange: [0, 1],
    extrapolate: 'clamp'
  })
  return (
    <View style={stl(styles.wrap, showTitle && styles.section)}>
      {!!tags.length && (
        <Text style={styles.tags} type='tinygrailText' size={13} bold align='center'>
          {tags.join('  ·  ')}
        </Text>
      )}
      {Array.from({ length: lanes }, (_item, index) => {
        const mine = left[index]
        const enemy = right[index]
        const lane = getLaneInfo(data.lanes[index])
        const flow = getLaneFlow(lane, mine?.move, enemy?.move)
        const color = getMoveColor(lane.from ?? -1)
        const direction = flow ? (flow.enemyWins ? -1 : 1) : 0
        const start = index * gap
        const clash = start + DEAL
        const hand = (side: number) =>
          progress && {
            opacity: progress.interpolate({
              inputRange: [start, start + 90],
              outputRange: [0, 1],
              extrapolate: 'clamp'
            }),
            transform: [
              {
                translateX: progress.interpolate({
                  inputRange: [start, clash, clash + 70, clash + 180],
                  outputRange: [-side * 26, side * 12, direction * 6, 0],
                  extrapolate: 'clamp'
                })
              }
            ]
          }
        const verdict = progress?.interpolate({
          inputRange: [clash, clash + 110],
          outputRange: [0, 1],
          extrapolate: 'clamp'
        })
        return (
          <Flex key={index} style={styles.row}>
            <Animated.View style={stl(styles.hand, hand(1))}>
              <ActionItem action={mine} winning={direction === 1} />
            </Animated.View>
            <View style={styles.lane}>
              <Animated.View style={stl(styles.verdict, verdict && { opacity: verdict })}>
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
              </Animated.View>
            </View>
            <Animated.View style={stl(styles.hand, hand(-1))}>
              <ActionItem action={enemy} enemy winning={direction === -1} />
            </Animated.View>
            {progress && (flow || lane.title === '同招') && (
              <GrailBurst
                clock={progress}
                start={clash}
                direction={direction}
                size={flow ? 84 : 54}
                color={flow ? color : _.select(...COLOR_SECTION.amber)}
              />
            )}
          </Flex>
        )
      })}
      <Animated.View
        style={stl(
          styles.summary,
          summary && {
            opacity: summary,
            transform: [
              { translateY: summary.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }
            ]
          }
        )}
      >
        <Stats player={data.players[0]} history={history} />
        <GrailDivider style={styles.divider} />
        <Stats player={data.players[1]} history={history} />
      </Animated.View>
    </View>
  )
}

export default observer(Round)
