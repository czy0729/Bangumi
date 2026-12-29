/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 02:00:00
 *
 * 暮海升空：海岬、烟柱与逆光
 */
import { memo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, {
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop
} from 'react-native-svg'
import { useStableFn } from '@utils/hooks'
import { useFlight } from './hooks'
import { LAND, SUN_X, SUN_Y } from './utils'

import type { LayoutChangeEvent } from 'react-native'
import type { Props } from '../backdrop/types'

const FRAME = {
  width: '100%',
  height: '100%',
  viewBox: '0 0 432 400',
  preserveAspectRatio: 'none'
} as const
const Shadow = Animated.createAnimatedComponent(LinearGradient)
const Ink = Animated.createAnimatedComponent(Path)
const Glow = Animated.createAnimatedComponent(Ellipse)
const ROADS = `M0 278Q33 270 48 252T101 233L125 222M0 296L37 287Q72 285 92 274T146 262
  M52 400Q49 363 80 349T107 303Q104 282 124 272M6 316L54 308Q80 302 98 309T161 307
  M99 335Q118 330 147 338T225 329L261 320M117 278Q138 293 153 290T195 298L216 312L254 320`

function Cosmonaut({ clock, allowed, release }: Pick<Props, 'clock' | 'allowed' | 'release'>) {
  const [ratio, setRatio] = useState(1)
  const onLayout = useStableFn((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    if (!width || !height) return
    const next = Math.round((width / 432 / (height / 400)) * 100) / 100
    setRatio(prev => (Math.abs(prev - next) < 0.015 ? prev : next))
  })
  const { plume, rim, flare, spark, cast, shade, vapor, glints, ripples, glitter, reflection } =
    useFlight(clock, release, !allowed, ratio)
  return (
    <View style={StyleSheet.absoluteFill} onLayout={onLayout}>
      <Svg {...FRAME}>
        <Defs>
          <LinearGradient id='capeSky' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#0c2047' />
            <Stop offset='0.43' stopColor='#275094' />
            <Stop offset='0.73' stopColor='#9079a5' />
            <Stop offset='1' stopColor='#ffc2ad' />
          </LinearGradient>
          <LinearGradient id='capeSea' x2='34%' y2='75%'>
            <Stop offset='0' stopColor='#fff1d5' />
            <Stop offset='0.21' stopColor='#ffaaa0' />
            <Stop offset='0.42' stopColor='#c07989' />
            <Stop offset='0.7' stopColor='#484b71' />
            <Stop offset='1' stopColor='#182a45' />
          </LinearGradient>
          <LinearGradient id='capeLand' x2='34%' y2='85%'>
            <Stop offset='0' stopColor='#ef7974' />
            <Stop offset='0.24' stopColor='#985068' />
            <Stop offset='0.51' stopColor='#494059' />
            <Stop offset='0.74' stopColor='#272e48' />
            <Stop offset='1' stopColor='#0f192e' />
          </LinearGradient>
          <RadialGradient id='dawn'>
            <Stop offset='0' stopColor='#fffbd0' />
            <Stop offset='0.23' stopColor='#ffceaa' stopOpacity={0.97} />
            <Stop offset='0.5' stopColor='#ffa2a0' stopOpacity={0.76} />
            <Stop offset='0.8' stopColor='#f57d98' stopOpacity={0.28} />
            <Stop offset='1' stopColor='#db7795' stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id='inlet'>
            <Stop offset='0' stopColor='#7fb3bd' stopOpacity={0.65} />
            <Stop offset='1' stopColor='#4fa5aa' stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={432} height={144} fill='url(#capeSky)' />
        <Ellipse cx={SUN_X} cy={SUN_Y} rx={375} ry={122} fill='url(#dawn)' />
        <Path
          d='M0 104Q115 94 359 109Q139 97 0 108ZM162 62L432 44V46Z'
          fill='#eb8097'
          opacity={0.35}
        />
        <Path d={LAND.haze} fill='#f6acaf' opacity={0.38} />
        <Path d={LAND.clouds} fill='#302650' opacity={0.46} />
        <Path d={LAND.edges} fill='none' stroke='#ffcab1' strokeWidth={0.65} opacity={0.54} />
        <Path d='M0 133Q211 109 432 132V400H0Z' fill='url(#capeSea)' />
        <Ellipse cx={214} cy={252} rx={132} ry={56} fill='url(#inlet)' />
        <Path d={LAND.shore} fill='url(#capeLand)' />
        <Path d={LAND.foam} stroke='#b2d4dd' strokeWidth={0.75} opacity={0.51} />
        <Path d={LAND.fields} fill='#c8a1a2' opacity={0.13} />
        <Path d={ROADS} fill='none' stroke='#f6b69d' strokeWidth={0.85} opacity={0.37} />
        <Path d={LAND.lanes} stroke='#ffc6a5' strokeWidth={0.75} opacity={0.32} />
        <Path d={LAND.roofs} fill='#ffc7a7' opacity={0.51} />
        <Path d={LAND.lights} stroke='#ffe0b6' strokeWidth={1.3} strokeLinecap='round' />
        <Ellipse cx={SUN_X} cy={SUN_Y} rx={362} ry={77} fill='url(#dawn)' opacity={0.83} />
        <Ellipse cx={-38} cy={195} rx={260} ry={187} fill='url(#dawn)' opacity={0.56} />
        <Ellipse cx={SUN_X} cy={SUN_Y} rx={81} ry={32} fill='url(#dawn)' />
      </Svg>
      <Svg {...FRAME} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id='capeShade' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#081329' stopOpacity={0.16} />
            <Stop offset='0.26' stopColor='#121633' stopOpacity={0} />
            <Stop offset='0.76' stopColor='#0a1326' stopOpacity={0.06} />
            <Stop offset='0.88' stopColor='#080e16' stopOpacity={0.34} />
            <Stop offset='1' stopColor='#080e16' />
          </LinearGradient>
          <Shadow id='umbra' gradientUnits='userSpaceOnUse' animatedProps={shade}>
            <Stop offset='0' stopColor='#151633' stopOpacity={0} />
            <Stop offset='0.22' stopColor='#171b3c' stopOpacity={0.06} />
            <Stop offset='0.46' stopColor='#191e41' stopOpacity={0.39} />
            <Stop offset='0.76' stopColor='#111e38' stopOpacity={0.67} />
            <Stop offset='1' stopColor='#101d37' stopOpacity={0.74} />
          </Shadow>
          <LinearGradient id='sunlitVapor' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#fffde0' />
            <Stop offset='0.36' stopColor='#ffe8cc' stopOpacity={0.96} />
            <Stop offset='0.78' stopColor='#ffd8be' stopOpacity={0.61} />
            <Stop offset='1' stopColor='#ffe3c6' stopOpacity={0.87} />
          </LinearGradient>
          <RadialGradient id='ignition'>
            <Stop offset='0' stopColor='#fff' />
            <Stop offset='0.06' stopColor='#fff9da' />
            <Stop offset='0.16' stopColor='#ffcf95' stopOpacity={0.85} />
            <Stop offset='0.34' stopColor='#ff9168' stopOpacity={0.44} />
            <Stop offset='0.63' stopColor='#f46364' stopOpacity={0.14} />
            <Stop offset='1' stopColor='#dc576f' stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ink animatedProps={glints} d={LAND.sea[0]} stroke='#fffbe6' strokeLinecap='round' />
        <Ink animatedProps={ripples} d={LAND.sea[1]} stroke='#fff' strokeLinecap='round' />
        <Ink animatedProps={glitter} d={LAND.sea[2]} stroke='#fff6d6' strokeLinecap='round' />
        <Glow animatedProps={reflection} rx={17} ry={63} fill='url(#ignition)' />
        <Ink animatedProps={cast} fill='url(#umbra)' />
        <Rect width={432} height={400} fill='url(#capeShade)' />
        <Ink animatedProps={plume} fill='#998fa4' fillOpacity={0.8} />
        <Ink animatedProps={rim} fill='url(#sunlitVapor)' />
        <Ink
          animatedProps={vapor}
          d='M249 321q1-3 5-2 0-3 4-2 1-4 5-2 4-1 5 3 5-1 6 2l4 1-9 1-4 2-10-1Z'
          fill='#ffe3ce'
          fillOpacity={0.84}
        />
        <Glow animatedProps={flare} fill='url(#ignition)' />
        <Ink animatedProps={spark} fill='#ffffea' />
      </Svg>
    </View>
  )
}

export default memo(Cosmonaut)
