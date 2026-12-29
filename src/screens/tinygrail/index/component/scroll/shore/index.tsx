/*
 * @Author: czy0729
 * @Date: 2026-12-29 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 21:00:00
 *
 * 晨光湖面蜻蜓与拍岸水光
 */
import { memo } from 'react'
import Animated from 'react-native-reanimated'
import Svg, { Circle, Ellipse, Path } from 'react-native-svg'
import { stl } from '@utils'
import {
  COLOR_HERO_ACCENT,
  COLOR_HERO_SAND,
  COLOR_HERO_SILVER,
  FACET,
  SEAL_COLOR
} from '@tinygrail/ui'
import { useFrame } from '../hooks'
import { useShore, useWater } from './hooks'
import { DROPS } from './utils'
import { styles } from './styles'

import type { Props, WaterProps } from './types'

const SILVER = COLOR_HERO_SILVER[0]
const GOLD = COLOR_HERO_SAND[0]

function Water(props: WaterProps) {
  const { outer, inner, glow } = useWater(props)
  return (
    <>
      {[outer, inner].map((ripple, index) => (
        <Animated.View key={index} style={stl(styles.ring, ripple)}>
          <Svg
            width='100%'
            height='100%'
            viewBox='-48 -14 96 28'
            preserveAspectRatio='none'
            fill='none'
          >
            <Ellipse rx={47} ry={13} stroke={SILVER} strokeOpacity={0.32} />
            <Ellipse rx={46} ry={12} stroke={FACET.color} strokeWidth={1.4} />
            <Path d='M-42 5Q-29 14 5 13M14 -12Q30 -11 39 -7' stroke={GOLD} strokeOpacity={0.52} />
          </Svg>
        </Animated.View>
      ))}
      <Animated.View style={stl(styles.glow, glow)}>
        <Svg width={104} height={16} viewBox='-52 -8 104 16'>
          <Path d='M-52 0Q0 -11 52 0Q0 8 -52 0' fill={GOLD} opacity={0.32} />
          <Path d='M-50 0Q-25 -1 -7 -5T49 0Q4 3 -50 0' fill={SEAL_COLOR.light} />
          <Path d='M-39 0L-5 -3L22 -1L4 0ZM12 -4L27 -3L35 -2Z' fill={FACET.color} />
        </Svg>
      </Animated.View>
    </>
  )
}

function Shore(props: Props) {
  const frame = useFrame(props.clock, 33)
  const { bank, insect, wings, plan, onLayout } = useShore({ ...props, clock: frame })
  return (
    <Animated.View style={stl(styles.bank, bank)} onLayout={onLayout}>
      {DROPS.map(index => (
        <Water key={index} clock={frame} plan={plan} index={index} />
      ))}
      <Animated.View style={stl(styles.insect, insect)}>
        <Animated.View style={stl(styles.wings, wings)}>
          <Svg width={32} height={20} viewBox='-16 -10 32 20'>
            <Path
              d='M3 0Q-11 -3 -9 -8Q-6 -11 3 0Q5 -10 10 -9Q14 -6 3 0Q12 1 10 6Q7 9 3 0Q-8 12 -10 7Q-11 3 3 0Z'
              fill={FACET.color}
              fillOpacity={0.86}
              stroke={SILVER}
              strokeWidth={0.7}
              strokeOpacity={0.6}
            />
          </Svg>
        </Animated.View>
        <Svg width={32} height={20} viewBox='-16 -10 32 20'>
          <Path d='M2 1L0 4M4 1L6 4' stroke={SILVER} strokeWidth={0.7} />
          <Path d='M-14 1L3 -1L7 0L3 1Z' fill={GOLD} />
          <Ellipse cx={3} rx={3.2} ry={1.7} fill={COLOR_HERO_ACCENT[0]} />
          <Circle cx={7} r={1.8} fill={GOLD} />
          <Circle cx={7.5} cy={-0.5} r={0.65} fill={SEAL_COLOR.light} />
        </Svg>
      </Animated.View>
    </Animated.View>
  )
}

export default memo(Shore)
