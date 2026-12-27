/*
 * @Author: czy0729
 * @Date: 2026-12-27 14:31:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 圣殿精炼星光与等级
 */
import { useId } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop
} from 'react-native-svg'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { _ } from '@stores'
import { LIGHT, SPARKS } from '../fireworks/svg/ds'
import { COLOR_ACCENT, COLOR_SECTION, RAINBOW } from '../theme'
import { useRadiance } from './hooks'
import { memoStyles } from './styles'

import type { Props, SparkProps } from './types'

const BOX = '0 0 112 70'
const FRAME =
  'M8 26L56 10L104 26M21 25L56 15L91 25M26 29V52M30 32V49M82 32V49M86 29V52M17 55H95M9 59H103'
const POINTS = 'M56 5Q56.7 13.3 66 14Q56.7 14.7 56 23Q55.3 14.7 46 14Q55.3 13.3 56 5Z'

function Sparks({ index, color }: SparkProps) {
  const { heads, trails, dust, glints } = SPARKS[index]
  return (
    <Svg width='100%' height='100%' viewBox='-100 -100 200 200' preserveAspectRatio='none'>
      <G strokeLinecap='round' fill='none'>
        <Path d={trails} stroke={color} strokeWidth={3} opacity={0.16} />
        <Path d={trails} stroke={color} strokeWidth={1} opacity={0.8} />
        <Path d={heads} stroke={color} strokeWidth={9} opacity={0.12} />
        <Path d={heads} stroke={color} strokeWidth={4} opacity={0.5} />
        <Path d={heads} stroke={LIGHT} strokeWidth={2} />
        <Path d={dust} stroke={color} strokeWidth={1.6} opacity={0.85} />
        <Path d={glints} stroke={LIGHT} strokeWidth={0.85} />
      </G>
    </Svg>
  )
}

const Radiance = observer(function Radiance({ phase, animated, clock }: Omit<Props, 'level'>) {
  const styles = memoStyles()
  const id = `forgeLight${useId().replace(/:/g, '')}`
  const { gather, glow, bloom, embers } = useRadiance({ phase, clock })
  if (!animated) return null

  const gold = _.isDark ? COLOR_ACCENT[1] : COLOR_SECTION.amber[0]
  const violet = _.isDark ? RAINBOW[2] : COLOR_SECTION.violet[0]
  const fill = `url(#${id})`
  return (
    <View style={styles.crown}>
      <Animated.View style={[styles.layer, gather]}>
        <Sparks index={2} color={violet} />
      </Animated.View>
      {phase === 'lit' && (
        <>
          <Animated.View style={[styles.layer, bloom]}>
            <Sparks index={0} color={gold} />
          </Animated.View>
          <Animated.View style={[styles.layer, embers]}>
            <Sparks index={3} color={violet} />
          </Animated.View>
        </>
      )}
      <Animated.View style={[styles.layer, glow]}>
        <Svg width='100%' height='100%' viewBox='-56 -35 112 70'>
          <Defs>
            <RadialGradient id={id}>
              <Stop offset='0' stopColor={LIGHT} />
              <Stop offset='0.07' stopColor={LIGHT} stopOpacity={0.98} />
              <Stop offset='0.21' stopColor={gold} stopOpacity={0.83} />
              <Stop offset='0.48' stopColor={gold} stopOpacity={0.35} />
              <Stop offset='0.72' stopColor={violet} stopOpacity={0.13} />
              <Stop offset='1' stopColor={violet} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle r={35} fill={fill} />
          <Ellipse rx={56} ry={3.2} fill={fill} />
          <G rotation={-12}>
            <Ellipse rx={39} ry={1.2} fill={fill} />
            <Ellipse rx={1.2} ry={30} fill={fill} />
          </G>
          <G rotation={32}>
            <Ellipse rx={21} ry={0.7} fill={fill} />
            <Ellipse rx={0.7} ry={21} fill={fill} />
          </G>
          <Circle r={2.2} fill={LIGHT} />
        </Svg>
      </Animated.View>
    </View>
  )
})

function TempleForge({ level, ...radiance }: Props) {
  const styles = memoStyles()
  const id = `forge${useId().replace(/:/g, '')}`
  const gold = _.select(...COLOR_ACCENT)
  return (
    <View style={styles.stage} pointerEvents='none'>
      <Svg style={styles.layer} width='100%' height='100%' viewBox={BOX}>
        <Defs>
          <LinearGradient id={id} x1='0%' y1='0%' x2='100%' y2='0%'>
            <Stop offset='0' stopColor={gold} stopOpacity={0} />
            <Stop offset='0.24' stopColor={gold} stopOpacity={0.48} />
            <Stop offset='0.5' stopColor={gold} />
            <Stop offset='0.76' stopColor={gold} stopOpacity={0.48} />
            <Stop offset='1' stopColor={gold} stopOpacity={0} />
          </LinearGradient>
          <RadialGradient id={`${id}Halo`}>
            <Stop offset='0' stopColor={LIGHT} />
            <Stop offset='0.23' stopColor={gold} stopOpacity={0.52} />
            <Stop offset='1' stopColor={gold} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Path d={FRAME} stroke={`url(#${id})`} strokeWidth={0.65} opacity={0.78} fill='none' />
        <Ellipse cx={56} cy={55} rx={44} ry={3} fill={`url(#${id}Halo)`} opacity={0.5} />
        <Circle cx={56} cy={14} r={10} fill={`url(#${id}Halo)`} />
        <Path d={POINTS} fill={_.isDark ? LIGHT : gold} />
      </Svg>
      <Radiance {...radiance} />
      <Text
        style={styles.level}
        size={styles.stage.height < 120 ? 28 : 38}
        lineHeight={1.1}
        numberOfLines={1}
        adjustsFontSizeToFit
        bold
      >
        +{level}
      </Text>
    </View>
  )
}

export default observer(TempleForge)
