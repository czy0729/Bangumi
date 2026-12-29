/*
 * @Author: czy0729
 * @Date: 2026-12-29 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 15:00:00
 *
 * 小圣杯首页晴日雪原
 */
import { memo } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop
} from 'react-native-svg'
import { stl } from '@utils'
import { COLOR_HERO_SILVER, FACET, SEAL_COLOR } from '@tinygrail/ui'
import { useFrame } from '../hooks'
import { SUN_PHASE, SUN_SPEED, beam, useCrystal, useDaySky } from './hooks'
import { CRYSTALS } from './utils'
import { styles } from './styles'

import type { Props } from './types'
import type { Crystal } from './types'

const SKY = {
  width: '100%',
  height: '100%',
  viewBox: '0 0 432 280',
  preserveAspectRatio: 'none'
} as const

const STATIC_BEAMS = [
  { id: 'wide', path: 'M291 0H336L150 280H36Z', phase: SUN_PHASE, speed: SUN_SPEED },
  { id: 'narrow', path: 'M351 0H367L231 280H183Z', phase: 2.8, speed: 0.81 },
  { id: 'edge', path: 'M381 0H429L384 280H275Z', phase: 4.9, speed: 0.66 }
].map(({ id, path, phase, speed }) => {
  const { opacity, transform } = beam(0, phase, speed)
  const scaleX = transform[1].scaleX
  const translateX = transform[0].translateX + 216 * (1 - scaleX)
  return {
    id,
    path,
    opacity,
    transform: `translate(${translateX.toFixed(2)} 0) scale(${scaleX.toFixed(4)} 1)`
  }
})

export const StaticDaySky = memo(function StaticDaySky() {
  return (
    <View style={styles.sky} pointerEvents='none'>
      <Svg {...SKY}>
        <Defs>
          <LinearGradient id='morningSky' x2='0%' y2='100%'>
            <Stop offset='0%' stopColor={COLOR_HERO_SILVER[0]} stopOpacity={0.16} />
            <Stop offset='100%' stopColor={COLOR_HERO_SILVER[0]} stopOpacity={0} />
          </LinearGradient>
          <RadialGradient id='cloud' cx='50%' cy='50%' r='50%'>
            <Stop offset='0%' stopColor={FACET.color} stopOpacity={0.95} />
            <Stop offset='100%' stopColor={FACET.color} stopOpacity={0} />
          </RadialGradient>
          {STATIC_BEAMS.map(({ id }) => (
            <LinearGradient key={id} id={`sunbeam-${id}`} x2='0%' y2='100%'>
              <Stop offset='0%' stopColor={SEAL_COLOR.light} stopOpacity={0.94} />
              <Stop offset='54%' stopColor={FACET.color} stopOpacity={0.5} />
              <Stop offset='100%' stopColor={FACET.color} stopOpacity={0} />
            </LinearGradient>
          ))}
        </Defs>
        <Rect width={432} height={280} fill='url(#morningSky)' />
        <Ellipse cx={65} cy={112} rx={130} ry={24} fill='url(#cloud)' />
        <Ellipse cx={92} cy={101} rx={64} ry={21} fill='url(#cloud)' />
        <Ellipse cx={381} cy={151} rx={144} ry={21} fill='url(#cloud)' />
        <Ellipse cx={345} cy={142} rx={76} ry={19} fill='url(#cloud)' />
        <Ellipse cx={16} cy={197} rx={148} ry={13} fill='url(#cloud)' />
        {STATIC_BEAMS.map(({ id, path, opacity, transform }) => (
          <G key={id} opacity={opacity} transform={transform}>
            <Path d={path} fill={`url(#sunbeam-${id})`} />
          </G>
        ))}
      </Svg>
    </View>
  )
})

export const DaySky = memo(function DaySky({ clock }: Props) {
  const { clouds, wide, narrow, edge } = useDaySky(clock)
  const beams = [
    { id: 'wide', motion: wide, path: 'M291 0H336L150 280H36Z' },
    { id: 'narrow', motion: narrow, path: 'M351 0H367L231 280H183Z' },
    { id: 'edge', motion: edge, path: 'M381 0H429L384 280H275Z' }
  ]
  return (
    <>
      <Animated.View style={stl(styles.sky, clouds)} renderToHardwareTextureAndroid>
        <Svg {...SKY}>
          <Defs>
            <LinearGradient id='morningSky' x2='0%' y2='100%'>
              <Stop offset='0%' stopColor={COLOR_HERO_SILVER[0]} stopOpacity={0.16} />
              <Stop offset='100%' stopColor={COLOR_HERO_SILVER[0]} stopOpacity={0} />
            </LinearGradient>
            <RadialGradient id='cloud' cx='50%' cy='50%' r='50%'>
              <Stop offset='0%' stopColor={FACET.color} stopOpacity={0.95} />
              <Stop offset='100%' stopColor={FACET.color} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width={432} height={280} fill='url(#morningSky)' />
          <Ellipse cx={65} cy={112} rx={130} ry={24} fill='url(#cloud)' />
          <Ellipse cx={92} cy={101} rx={64} ry={21} fill='url(#cloud)' />
          <Ellipse cx={381} cy={151} rx={144} ry={21} fill='url(#cloud)' />
          <Ellipse cx={345} cy={142} rx={76} ry={19} fill='url(#cloud)' />
          <Ellipse cx={16} cy={197} rx={148} ry={13} fill='url(#cloud)' />
        </Svg>
      </Animated.View>
      {beams.map(({ id, motion, path }) => (
        <Animated.View
          key={id}
          style={stl(styles.sky, motion)}
          renderToHardwareTextureAndroid
        >
          <Svg {...SKY}>
            <Defs>
              <LinearGradient id={`sunbeam-${id}`} x2='0%' y2='100%'>
                <Stop offset='0%' stopColor={SEAL_COLOR.light} stopOpacity={0.94} />
                <Stop offset='54%' stopColor={FACET.color} stopOpacity={0.5} />
                <Stop offset='100%' stopColor={FACET.color} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Path d={path} fill={`url(#sunbeam-${id})`} />
          </Svg>
        </Animated.View>
      ))}
    </>
  )
})

function IceCrystals({ clock, crystal }: Props & { crystal: Crystal }) {
  const { left, top, path } = crystal
  const light = useCrystal(clock, crystal)
  return (
    <Animated.View
      style={stl(styles.crystals, { left, top }, light)}
      renderToHardwareTextureAndroid
    >
      <Svg width={80} height={36} viewBox='-40 -18 80 36'>
        <Path d={path} fill={COLOR_HERO_SILVER[0]} opacity={0.24} transform='translate(0 1)' />
        <Path d={path} fill={FACET.color} />
      </Svg>
    </Animated.View>
  )
}

function Snowfield({ clock }: Props) {
  const frame = useFrame(clock, 50)
  return (
    <View style={styles.plane} pointerEvents='none' accessible={false}>
      <Svg width='100%' height='100%' viewBox='0 0 432 160' preserveAspectRatio='none'>
        <Defs>
          <LinearGradient id='snowSlope' x1='0%' y1='0%' x2='12%' y2='100%'>
            <Stop offset='0%' stopColor={FACET.color} />
            <Stop offset='36%' stopColor={COLOR_HERO_SILVER[1]} />
            <Stop offset='100%' stopColor={COLOR_HERO_SILVER[1]} stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id='snowDrift' x1='0%' y1='0%' x2='0%' y2='100%'>
            <Stop offset='0%' stopColor={FACET.color} />
            <Stop offset='60%' stopColor={FACET.color} stopOpacity={0.35} />
            <Stop offset='100%' stopColor={FACET.color} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path
          d='M0 12Q40 0 98 13T215 14C305 1 320 33 432 6V160H0Z'
          fill='url(#snowSlope)'
          opacity={0.72}
        />
        <Path d='M432 22C350 11 304 62 152 67Q285 77 432 56Z' fill='url(#snowDrift)' />
        <Path d='M0 36C113 30 158 100 347 85L432 76V160H0Z' fill='url(#snowSlope)' />
        <Path d='M432 57C321 54 235 146 0 111V160H432Z' fill='url(#snowDrift)' />
        <Path d='M0 83C64 82 125 144 268 150L0 160Z' fill='url(#snowDrift)' />
      </Svg>
      {CRYSTALS.map(crystal => (
        <IceCrystals key={crystal.phase} clock={frame} crystal={crystal} />
      ))}
    </View>
  )
}

export default memo(Snowfield)
