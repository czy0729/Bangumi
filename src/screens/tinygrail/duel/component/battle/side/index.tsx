/*
 * @Author: czy0729
 * @Date: 2026-12-20 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 对战栏单侧选手信息与血条
 */
import { Animated, View } from 'react-native'
import { observer } from 'mobx-react'
import { LinearGradient, Text } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { COLOR_SECTION, COVER_SHADE_GRADIENT, GrailBurst, TempleCover } from '@tinygrail/ui'
import { memoStyles } from '../styles'
import { getDuelNameSize } from '../../../utils'
import HpBar from '../../hp-bar'

import type { Props } from './types'

function Side({ fighter, enemy, hp, max, progress, impact, delta }: Props) {
  const styles = memoStyles()
  const name = fighter.name || (enemy ? '对手' : '我方')
  const direction = enemy ? 1 : -1
  const hit =
    progress &&
    delta < 0 &&
    progress.interpolate({
      inputRange: [impact, impact + 45, impact + 105, impact + 190],
      outputRange: [0, direction * 5, -direction * 2, 0],
      extrapolate: 'clamp'
    })
  return (
    <View style={styles.side}>
      <Animated.View style={stl(styles.poster, hit && { transform: [{ translateX: hit }] })}>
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
          <LinearGradient
            style={styles.shade}
            colors={COVER_SHADE_GRADIENT}
            hue={false}
            pointerEvents='none'
          />
          <Text style={styles.owner} size={11} align='center' bold numberOfLines={1}>
            {fighter.playerName || (enemy ? '对手' : '我方')}
          </Text>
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
            style={stl(styles.bar, enemy && styles.mirror)}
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
