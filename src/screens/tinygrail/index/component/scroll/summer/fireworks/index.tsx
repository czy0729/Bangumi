/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 远岸串天猴
 */
import { useState } from 'react'
import Animated from 'react-native-reanimated'
import { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg'
import { RAINBOW } from '@tinygrail/ui/theme'
import { SUMMER } from '../styles'
import { useRocket } from './hooks'
import { createFlight } from './utils'

import type { Palette, Props, ShotProps } from './types'

const Glow = Animated.createAnimatedComponent(Circle)
const Stroke = Animated.createAnimatedComponent(Path)
const PALETTES: readonly Palette[] = [
  {
    id: 'summerRocketWarm',
    core: RAINBOW[1],
    inner: SUMMER.light,
    mid: '#ffb660',
    outer: '#ff9252',
    trail: '#ff995e',
    trailLight: SUMMER.light,
    spark: '#ffca85',
    reflection: SUMMER.light
  },
  {
    id: 'summerRocketRose',
    core: '#fff2f8',
    inner: '#ffd0e2',
    mid: '#ff92be',
    outer: '#ff6ba6',
    trail: '#ff8fbd',
    trailLight: '#ffd6e8',
    spark: '#ffc3da',
    reflection: '#ffd7e8'
  }
]

function Shot({ slot, palette, time, still, flight }: ShotProps) {
  const { head, glow, trail, sparks, reflection } = useRocket({ slot, time, still, flight })
  return (
    <G>
      <Defs>
        <RadialGradient id={palette.id}>
          <Stop offset='0' stopColor={palette.core} />
          <Stop offset='0.1' stopColor={palette.inner} stopOpacity={0.92} />
          <Stop offset='0.3' stopColor={palette.mid} stopOpacity={0.46} />
          <Stop offset='1' stopColor={palette.outer} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <G fill='none' strokeLinecap='round'>
        <G opacity={0.14}>
          <Stroke animatedProps={trail} stroke={palette.trail} strokeWidth={1.8} />
        </G>
        <Stroke animatedProps={trail} stroke={palette.trailLight} strokeWidth={0.65} />
        <Stroke animatedProps={sparks} stroke={palette.spark} strokeWidth={0.72} />
        <Stroke animatedProps={reflection} stroke={palette.reflection} strokeWidth={0.65} />
      </G>
      <Glow animatedProps={glow} fill={`url(#${palette.id})`} />
      <Glow animatedProps={head} r={0.9} fill={palette.core} />
    </G>
  )
}

export default function Rocket(props: Props) {
  const [flight] = useState(createFlight)
  return (
    <G>
      {PALETTES.map((palette, index) => (
        <Shot
          key={palette.id}
          {...props}
          flight={flight}
          slot={index === 0 ? 0 : 1}
          palette={palette}
        />
      ))}
    </G>
  )
}
