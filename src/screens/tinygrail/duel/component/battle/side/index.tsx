/*
 * @Author: czy0729
 * @Date: 2026-12-20 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 07:49:00
 *
 * 对战栏单侧选手信息与血条
 */
import { Animated, View } from 'react-native'
import { observer } from 'mobx-react'
import { LinearGradient, Text } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { useNavigation } from '@utils/hooks'
import TinygrailAvatar from '@tinygrail/_/avatar'
import { COLOR_SECTION, COVER_SHADE_GRADIENT, GrailBurst, TempleCover } from '@tinygrail/ui'
import { getDuelNameSize } from '../../../utils'
import HpBar from '../../hp-bar'
import { memoStyles } from '../styles'

import type { Props } from './types'

function Side({ fighter, enemy, hp, max, progress, impact, delta, lead, reversed }: Props) {
  const navigation = useNavigation()
  const styles = memoStyles()
  const name = fighter.name || (enemy ? '对手' : '我方')
  const ownerName = fighter.playerName || (enemy ? '对手' : '我方')
  const direction = enemy ? 1 : -1
  const hit =
    progress &&
    delta < 0 &&
    progress.interpolate({
      inputRange: [impact, impact + 45, impact + 105, impact + 190],
      outputRange: [0, direction * 5, -direction * 2, 0],
      extrapolate: 'clamp'
    })
  const leading = lead > 0
  const swap = reversed && progress
  const scale = swap
    ? swap.interpolate({
        inputRange: [impact, impact + 110, impact + 300],
        outputRange: [1, leading ? 1.09 : 0.93, 1],
        extrapolate: 'clamp'
      })
    : 1
  const dim = swap
    ? swap.interpolate({
        inputRange: [impact, impact + 110, impact + 300],
        outputRange: leading ? [0.46, 0, 0] : [0, 0.68, 0.46],
        extrapolate: 'clamp'
      })
    : lead < 0
    ? 0.46
    : 0
  return (
    <View style={styles.side}>
      <Animated.View
        style={stl(styles.poster, {
          transform: [{ translateX: hit || 0 }, { scale }]
        })}
      >
        <TempleCover
          cover={fighter.icon}
          width={styles.poster.width}
          height={styles.poster.height}
          imageViewer={false}
          framed
          level={fighter.level}
          refine={fighter.refine}
          fallback={
            <Text type='tinygrailText' size={24}>
              {name.slice(0, 1)}
            </Text>
          }
        >
          <Animated.View style={stl(styles.dim, { opacity: dim })} pointerEvents='none' />
          <LinearGradient
            style={styles.shade}
            colors={COVER_SHADE_GRADIENT}
            hue={false}
            pointerEvents='none'
          />
          <View style={styles.owner} pointerEvents='box-none'>
            {!!fighter.avatar && (
              <TinygrailAvatar
                navigation={navigation}
                src={fighter.avatar}
                size={20}
                userId={fighter.playerId || ownerName}
                name={ownerName}
              />
            )}
            <Text style={styles.ownerName} size={11} lineHeight={16} bold numberOfLines={1}>
              {ownerName}
            </Text>
          </View>
        </TempleCover>
        {progress && delta !== 0 && (
          <GrailBurst
            clock={progress}
            start={impact}
            size={styles.poster.width}
            color={delta < 0 ? _.select(...COLOR_SECTION.coral) : _.select(...COLOR_SECTION.jade)}
          />
        )}
      </Animated.View>
      <Text
        style={styles.name}
        type='tinygrailPlain'
        align='center'
        size={getDuelNameSize(name, 14, 11)}
        lineHeight={18}
        bold
        numberOfLines={1}
      >
        {name}
      </Text>
      {max > 0 && (
        <>
          <HpBar
            hp={hp}
            max={max}
            height={8}
            style={stl(styles.bar, !enemy && styles.mirror)}
            color={enemy ? _.colorAsk : _.colorBid}
          />
          <Text style={styles.hp} type='tinygrailPlain' size={12} bold align='center'>
            {hp} / {max}
          </Text>
        </>
      )}
    </View>
  )
}

export default observer(Side)
