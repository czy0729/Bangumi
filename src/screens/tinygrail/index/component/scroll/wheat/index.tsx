/*
 * @Author: czy0729
 * @Date: 2026-12-29 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 小圣杯首页风起麦田
 */
import { memo } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg'
import { stl } from '@utils'
import { COLOR_HERO_SAND, COLOR_UPGRADE, FACET, SEAL_COLOR } from '@tinygrail/ui'
import { useFrame } from '../hooks'
import { DaySky } from '../soft-dust'
import { useApple, useBank, useGrain, useSheaf, useTail } from './hooks'
import { GRAINS, SHEAVES } from './utils'
import { WHEAT, styles } from './styles'

import type { BankProps, GrainProps, Props, SheafProps } from './types'

const GOLD = COLOR_HERO_SAND[0]

function Sheaf(props: SheafProps) {
  const { sheaf } = props
  const sway = useSheaf(props)
  return (
    <Animated.View
      style={stl(styles.sheaf, { left: sheaf.left }, sway)}
      renderToHardwareTextureAndroid
    >
      <Svg width='100%' height='100%' viewBox='0 0 48 120' preserveAspectRatio='none'>
        <Path d={sheaf.stems} fill='none' stroke={GOLD} strokeWidth={0.7} opacity={0.38} />
        <Path d={sheaf.ears} fill={GOLD} opacity={0.45} />
        <Path
          d={sheaf.ears}
          fill={COLOR_UPGRADE.tip[0]}
          transform='translate(-0.5 -0.7)'
          opacity={0.55}
        />
      </Svg>
    </Animated.View>
  )
}

function Tail(props: Props) {
  const motion = useTail(props)
  return (
    <View style={styles.verge}>
      <Animated.View style={stl(styles.tail, motion)} renderToHardwareTextureAndroid>
        <Svg width={96} height={104} viewBox='0 0 96 104'>
          <Defs>
            <LinearGradient id='tailFur' x1='0%' y1='0%' x2='80%' y2='100%'>
              <Stop offset='0%' stopColor='#f3bf75' />
              <Stop offset='48%' stopColor='#c97540' />
              <Stop offset='100%' stopColor='#84412e' />
            </LinearGradient>
          </Defs>
          <Path
            d='M51 66C54 52 37 51 29 38L33 39Q19 27 29 7Q32 13 42 15Q58 19 59 34L61 30Q66 43 59 56L57 66Z'
            fill='url(#tailFur)'
          />
          <Path
            d='M29 38L33 39Q23 29 27 18Q29 34 45 39L41 39Q57 46 55 61Q52 50 42 48Q34 45 29 38Z'
            fill='#8a4532'
            opacity={0.48}
          />
          <Path
            d='M29 7Q32 13 42 15Q51 17 56 25L48 22L51 28L41 24L42 30L34 24L33 30Q22 23 29 7Z'
            fill='#fffae8'
            stroke='#e7ba83'
            strokeWidth={0.7}
          />
          <Path d='M29 10Q29 20 38 24L33 22L33 28Q25 21 29 10Z' fill='#f5dcb7' />
          <Path d='M54 28Q61 38 56 47Q57 38 54 35L56 36Z' fill='#f7b664' />
        </Svg>
      </Animated.View>
    </View>
  )
}

function Wheat(props: Props) {
  const frame = useFrame(props.clock, 33)
  return (
    <View style={styles.sky}>
      <Svg width='100%' height='100%'>
        <Defs>
          <LinearGradient id='wheatSky' x2='0%' y2='100%'>
            <Stop offset='0%' stopColor={WHEAT.sky} />
            <Stop offset='62%' stopColor={WHEAT.light} />
            <Stop offset='74%' stopColor={SEAL_COLOR.light} stopOpacity={0.8} />
            <Stop offset='100%' stopColor={SEAL_COLOR.light} stopOpacity={0} />
          </LinearGradient>
          <RadialGradient id='wheatLight' cx='68%' cy='58%' r='42%'>
            <Stop offset='0%' stopColor={FACET.color} />
            <Stop offset='100%' stopColor={FACET.color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width='100%' height='100%' fill='url(#wheatSky)' />
        <Rect width='100%' height='100%' fill='url(#wheatLight)' />
      </Svg>
      <DaySky clock={props.clock} />
      <View style={styles.hills}>
        <Svg width='100%' height='100%' viewBox='0 0 432 118' preserveAspectRatio='none'>
          <Defs>
            <LinearGradient id='wheatHill' x2='0%' y2='100%'>
              <Stop offset='0%' stopColor={COLOR_UPGRADE.tip[0]} stopOpacity={0.48} />
              <Stop offset='90%' stopColor={SEAL_COLOR.light} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Path d='M0 13C86 12 147 70 266 43S395 9 432 15V118H0Z' fill='url(#wheatHill)' />
          <Path d='M0 38C112 22 201 99 432 39V118H0Z' fill='url(#wheatHill)' />
          <Path d='M0 52Q84 44 206 80Q75 54 0 65Z' fill={FACET.color} opacity={0.56} />
          <Path d='M0 69C184 98 297 51 432 56V118H0Z' fill='url(#wheatHill)' />
        </Svg>
      </View>
      <Tail clock={frame} wind={props.wind} />
      {SHEAVES.map(sheaf => (
        <Sheaf key={sheaf.x} {...props} clock={frame} sheaf={sheaf} />
      ))}
    </View>
  )
}

function Grain(props: GrainProps) {
  const style = useGrain(props)
  return (
    <Animated.View style={stl(styles.grain, style)} renderToHardwareTextureAndroid>
      <Svg width={10} height={6}>
        <Path d='M1 4Q2 -1 9 2Q8 7 1 4Z' fill={GOLD} />
        <Path d='M1 4Q2 -1 9 2Q5 2 1 4Z' fill={COLOR_UPGRADE.tip[0]} />
      </Svg>
    </Animated.View>
  )
}

export const Grains = memo(function Grains({ target, ...props }: BankProps) {
  const { bank, width, onLayout } = useBank(target)
  const frame = useFrame(props.clock, 33)
  const apple = useApple({ clock: frame, wind: props.wind }, width)
  return (
    <Animated.View style={stl(styles.bank, bank)} onLayout={onLayout}>
      <Animated.View style={stl(styles.apple, apple)} renderToHardwareTextureAndroid>
        <Svg width={18} height={20} viewBox='0 0 18 20'>
          <Defs>
            <RadialGradient id='appleSkin' cx='32%' cy='26%' r='76%'>
              <Stop offset='0%' stopColor='#ff9670' />
              <Stop offset='48%' stopColor='#e55439' />
              <Stop offset='100%' stopColor='#a52f28' />
            </RadialGradient>
          </Defs>
          <Path d='M9 7Q9 4 7 1' fill='none' stroke='#775037' strokeWidth={1.3} />
          <Path d='M9 5Q10 0 16 1Q15 5 9 5Z' fill='#75813f' />
          <Path
            d='M9 6C3 3 0 8 2 13Q4 19 9 17Q14 19 16 13C18 8 15 3 9 6Z'
            fill='url(#appleSkin)'
          />
          <Path d='M4 11Q3 7 7 7Q5 8 4 11Z' fill='#ffefce' />
        </Svg>
      </Animated.View>
      {GRAINS.map(index => (
        <Grain key={index} {...props} clock={frame} width={width} index={index} />
      ))}
    </Animated.View>
  )
})

export default memo(Wheat)
