/*
 * @Author: czy0729
 * @Date: 2026-12-29 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 15:00:00
 *
 * 小圣杯首页晨光湖面
 */
import { memo } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg'
import { stl } from '@utils'
import { COLOR_HERO_SAND, COLOR_HERO_SILVER, FACET, SEAL_COLOR } from '@tinygrail/ui'
import { useFrame } from '../hooks'
import { useReflection } from './hooks'
import { REFLECTIONS } from './utils'
import { styles } from './styles'

import type { Props } from './types'
import type { Reflection } from './types'

function Glints({ clock, reflection }: Props & { reflection: Reflection }) {
  const { left, top, silver, gold } = reflection
  const motion = useReflection(clock, reflection)
  return (
    <Animated.View style={stl(styles.glints, { left, top }, motion)} renderToHardwareTextureAndroid>
      <Svg width='100%' height='100%' viewBox='-56 -16 112 32'>
        <Path d={silver} fill={COLOR_HERO_SILVER[0]} opacity={0.24} transform='translate(0 1.4)' />
        <Path d={silver} fill={FACET.color} />
        {!!gold && (
          <>
            <Path d={gold} fill={COLOR_HERO_SAND[0]} opacity={0.62} transform='translate(0 1.4)' />
            <Path d={gold} fill={SEAL_COLOR.light} />
          </>
        )}
      </Svg>
    </Animated.View>
  )
}

function WaterLight({ clock }: Props) {
  const frame = useFrame(clock, 40)
  return (
    <View style={styles.plane} pointerEvents='none' accessible={false}>
      <Svg width='100%' height='100%' viewBox='0 0 432 200' preserveAspectRatio='none'>
        <Defs>
          <RadialGradient id='waterShade' cx='50%' cy='50%' r='50%'>
            <Stop offset='0%' stopColor={COLOR_HERO_SILVER[0]} stopOpacity={0.22} />
            <Stop offset='100%' stopColor={COLOR_HERO_SILVER[0]} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={216} cy={20} rx={340} ry={20} fill='url(#waterShade)' opacity={0.48} />
        <Ellipse cx={60} cy={124} rx={150} ry={78} fill='url(#waterShade)' />
        <Ellipse cx={366} cy={132} rx={142} ry={68} fill='url(#waterShade)' />
      </Svg>
      {REFLECTIONS.map(reflection => (
        <Glints key={reflection.top + reflection.left} clock={frame} reflection={reflection} />
      ))}
    </View>
  )
}

export default memo(WaterLight)
