/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:30:00
 *
 * 小圣杯首页晴空风车
 */
import { memo } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { stl } from '@utils'
import { useWindmill } from './hooks'
import { styles, WINDMILL as C } from './styles'

import type { Props } from './types'

function Tower() {
  return (
    <Svg width='100%' height='100%' viewBox='0 0 92 108'>
      <Path d='M36 48H56L63 108H29Z' fill={C.white} />
      <Path d='M48 48H56L63 108H49Q54 83 48 48' fill={C.shade} />
      <Path d='M33 49Q35 39 46 33Q57 39 59 49Z' fill={C.slate} />
      <Path d='M33 50H59M32 82H60' stroke={C.sun} strokeWidth={2} />
      <Path d='M44 71V65Q46 61 48 65V71ZM42 108V96A4 4 0 0 1 50 96V108Z' fill={C.slate} />
    </Svg>
  )
}

function Sails() {
  return (
    <Svg width='100%' height='100%' viewBox='-46 -46 92 92'>
      {[0, 90, 180, 270].map(rotation => (
        <G key={rotation} transform={`rotate(${rotation})`}>
          <Path d='M0 -43H10L5 -11H0Z' fill={C.white} stroke={C.shade} strokeWidth={0.8} />
          <Path d='M0 -40H9.5L9 -37H0Z' fill={C.sun} />
          <Path d='M0 -32H8M0 -25H7M0 -18H6' stroke={C.shade} />
          <Path d='M0 0V-44' stroke={C.slate} strokeWidth={1.5} strokeLinecap='round' />
        </G>
      ))}
      <Circle r={4} fill={C.white} />
      <Circle r={2.6} fill={C.sun} />
    </Svg>
  )
}

function Hills() {
  return (
    <View style={styles.hills}>
      <Svg width='100%' height='100%' viewBox='0 0 432 190' preserveAspectRatio='none'>
        <Defs>
          <LinearGradient id='millField' x2='0%' y2='100%'>
            <Stop offset='0%' stopColor={C.meadow} />
            <Stop offset='32%' stopColor={C.horizon} stopOpacity={0.76} />
            <Stop offset='73%' stopColor={C.meadow} stopOpacity={0.66} />
            <Stop offset='85%' stopColor={C.grass} />
            <Stop offset='100%' stopColor={C.grass} stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id='millSlope' x2='0%' y2='100%'>
            <Stop offset='0%' stopColor={C.grass} stopOpacity={0.26} />
            <Stop offset='66%' stopColor={C.grass} stopOpacity={0.72} />
            <Stop offset='100%' stopColor={C.grass} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path
          d='M0 46Q54 33 146 70T304 46Q374 19 432 32V40C386 33 391 29 263 78S99 52 0 61Z'
          fill={C.ridge}
          opacity={0.36}
        />
        <Path d='M0 61C99 52 135 127 263 78S386 33 432 40V190H0Z' fill='url(#millField)' />
        <Path d='M0 103C154 170 296 62 432 96V190H0Z' fill='url(#millSlope)' />
        <Path d='M0 118C99 104 205 182 432 127V190H0Z' fill='url(#millSlope)' />
        <Path
          d='M51 62C107 80 8 95 42 113S156 131 93 166H63C142 128 55 137 31 114S98 81 51 62'
          fill={C.horizon}
          opacity={0.86}
        />
        <Path d='M287 74Q383 33 432 41V46Q383 37 287 74' fill={C.white} opacity={0.64} />
      </Svg>
    </View>
  )
}

function Windmill(props: Props) {
  const { clouds, near, far } = useWindmill(props)
  return (
    <View style={styles.sky}>
      <Svg width='100%' height='100%'>
        <Defs>
          <LinearGradient id='millSky' x2='0%' y2='100%'>
            <Stop offset='0%' stopColor={C.sky} />
            <Stop offset='62%' stopColor={C.horizon} />
            <Stop offset='100%' stopColor={C.horizon} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width='100%' height='100%' fill='url(#millSky)' />
      </Svg>
      <Animated.View style={stl(styles.clouds, clouds)} renderToHardwareTextureAndroid>
        <Svg width='100%' height='100%' viewBox='0 0 480 160' preserveAspectRatio='none'>
          <G fill={C.white}>
            <Path d='M0 20Q29 8 45 34Q75 23 86 54Q106 50 115 65L169 69H0Z' opacity={0.86} />
            <Path d='M0 52Q38 37 60 67Q84 61 102 76L137 79H0Z' opacity={0.58} />
            <Path
              d='M480 45Q437 33 422 71Q386 61 377 96Q356 90 344 109L285 113H480Z'
              opacity={0.9}
            />
            <Path d='M480 80Q448 64 429 95Q398 91 389 113L323 119H480Z' opacity={0.62} />
            <Path d='M295 38L322 35Q331 22 345 31Q358 25 367 37Z' opacity={0.72} />
          </G>
        </Svg>
      </Animated.View>
      <View style={styles.far}>
        <Tower />
        <Animated.View style={stl(styles.sails, far)} renderToHardwareTextureAndroid>
          <Sails />
        </Animated.View>
      </View>
      <View style={styles.near}>
        <Tower />
        <Animated.View style={stl(styles.sails, near)} renderToHardwareTextureAndroid>
          <Sails />
        </Animated.View>
      </View>
      <Hills />
    </View>
  )
}

export default memo(Windmill)
