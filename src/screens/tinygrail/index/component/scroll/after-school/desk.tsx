/*
 * @Author: czy0729
 * @Date: 2026-12-30 03:16:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:16:00
 *
 * 窗边课桌、随身听和拍立得
 */
import { StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { stl } from '@utils'
import { useDesk } from './hooks'
import { styles } from './styles'

import type { DeskProps } from './types'

const DESK = {
  width: '100%',
  height: '100%',
  viewBox: '0 0 432 90',
  preserveAspectRatio: 'none'
} as const
const WALKMAN = {
  width: '100%',
  height: '100%',
  viewBox: '0 0 148 66'
} as const
const PHOTO = {
  width: '100%',
  height: '100%',
  viewBox: '0 0 47 39'
} as const
const TILT = 'rotate(-12 34 29)'
const Stroke = Animated.createAnimatedComponent(Path)

function Desk({ motion }: DeskProps) {
  const { photo, image, reels, reflection } = useDesk(motion)
  return (
    <View style={styles.desk}>
      <Svg {...DESK}>
        <Defs>
          <LinearGradient id='classWood' x2='96%' y2='28%'>
            <Stop offset='0' stopColor='#dfb790' />
            <Stop offset='0.37' stopColor='#fae2ba' />
            <Stop offset='0.72' stopColor='#ffefcb' />
            <Stop offset='1' stopColor='#e8cab1' />
          </LinearGradient>
        </Defs>
        <Path d='M0 0H432V90H0Z' fill='#e2f1f4' />
        <Path d='M0 5L432 10V17H0Z' fill='#a1c5ce' />
        <Path d='M0 6L432 11V14L0 10Z' fill='#faffff' />
        <Path d='M0 13L432 18V90H0Z' fill='url(#classWood)' />
        <Path d='M0 15L432 19' stroke='#fff6dd' strokeWidth={2} />
        <Path
          d='M3 32L108 30M148 27L226 29L207 30M259 25L419 28M377 39L274 38L348 41M41 49L146 52M233 58L382 63M34 65L269 67'
          fill='none'
          stroke='#c29b81'
          opacity={0.4}
        />
        <Path
          d='M0 13H27L114 90H0ZM103 14H116L218 90H186ZM303 17H311L412 90H390ZM369 17H432V68Z'
          fill='#686e96'
          opacity={0.14}
        />
      </Svg>
      <Svg {...DESK} style={StyleSheet.absoluteFill}>
        <Stroke animatedProps={reflection} fill='none' stroke='#fff' strokeWidth={2} />
      </Svg>
      <Svg {...DESK} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id='classEdge' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#e3e8ee' stopOpacity={0} />
            <Stop offset='1' stopColor='#e3e8ee' />
          </LinearGradient>
        </Defs>
        <Rect y={62} width={432} height={28} fill='url(#classEdge)' />
      </Svg>
      <View style={styles.objects}>
        <Svg width={148} height={66} viewBox='0 0 148 66'>
          <Path
            d='M7 24L53 13L71 45L18 57ZM75 28L122 33L118 66L73 60Z'
            fill='#705676'
            opacity={0.23}
          />
          <G transform={TILT}>
            <Rect x={6} y={12} width={56} height={39} rx={4} fill='#27628b' />
            <Rect x={6} y={10} width={56} height={37} rx={4} fill='#59bce6' stroke='#f1ffff' />
            <Rect x={10} y={14} width={48} height={30} rx={2} fill='#2585b1' stroke='#85effb' />
            <Path d='M14 37L17 19H52L55 37Z' fill='#164d76' />
            <Path d='M19 37L21 33H48L50 37Z' fill='#8ce6f0' />
            <Rect x={16} y={22} width={36} height={12} rx={6} fill='#70c9df' />
            <Circle cx={23} cy={28} r={5.5} fill='#255278' />
            <Circle cx={45} cy={28} r={5.5} fill='#255278' />
          </G>
        </Svg>
        <Svg {...WALKMAN} style={StyleSheet.absoluteFill}>
          <G transform={TILT}>
            <Stroke animatedProps={reels} stroke='#f7ffff' strokeWidth={1.4} />
          </G>
        </Svg>
        <Svg {...WALKMAN} style={StyleSheet.absoluteFill}>
          <G transform={TILT}>
            <Path d='M10 15H26L14 43H10ZM30 14H36L24 43H18Z' fill='#c0ffff' opacity={0.29} />
            <Path d='M15 40H32M36 40H41M49 40H54' stroke='#e0ffff' strokeWidth={1.4} />
            <Path d='M13 9H20M23 9H30M33 9H40' stroke='#486a89' strokeWidth={3} />
            <Path d='M44 9H50' stroke='#ed8566' strokeWidth={3} />
          </G>
        </Svg>
        <Animated.View style={stl(styles.photo, photo)}>
          <Svg width={47} height={39} viewBox='0 0 47 39'>
            <Rect x={1} y={1} width={45} height={37} fill='#fffdf4' />
            <Path d='M5 7L40 7M5 9L40 9' stroke='#d5d7cf' />
            <Path
              d='M8 29L12 23H6M13 29h.4M17 25l2 -2V29M23 24q5 -3 4 1l-5 4h6'
              stroke='#69839d'
              fill='none'
              strokeLinecap='round'
            />
          </Svg>
          <Animated.View style={[StyleSheet.absoluteFill, image]}>
            <Svg {...PHOTO}>
              <Rect x={4} y={3} width={39} height={28} fill='#61c6e0' />
              <Path d='M4 3H43V10Q31 8 22 11T4 10Z' fill='#17689c' />
              <Path d='M4 10Q15 14 26 10L42 9M8 7L20 8M32 13H38' stroke='#ceffff' fill='none' />
              <Path
                d='M13 17Q18 13 24 17L28 15V19L24 17Q18 21 13 17M4 25Q6 15 15 23Q21 20 24 26Q33 16 43 20V31H4Z'
                fill='#f8ffff'
              />
              <Path d='M4 27L20 28V31H4ZM29 28L43 25V31H29Z' fill='#76a7be' />
            </Svg>
          </Animated.View>
        </Animated.View>
        <View style={styles.cord}>
          <Svg width={148} height={66}>
            <Path
              d='M60 15C92 -6 122 21 82 21C45 21 65 42 77 41Q53 44 59 66M77 41Q91 42 94 34'
              stroke='#887475'
              strokeWidth={2.5}
              opacity={0.32}
              fill='none'
            />
            <Path
              d='M60 14C92 -7 122 20 82 20C45 20 65 41 77 40Q53 43 59 66M77 40Q91 41 94 33'
              stroke='#fff'
              strokeWidth={1.65}
              fill='none'
            />
            <Path
              d='M57 16L65 11M92 36L98 30M59 60L58 53'
              stroke='#fbffff'
              strokeWidth={3.5}
              strokeLinecap='round'
            />
            <Ellipse cx={99} cy={30} rx={5.2} ry={3.8} fill='#fff' stroke='#b2cddd' />
            <Ellipse cx={101} cy={30} rx={2.1} ry={2.6} fill='#5a809c' />
            <Ellipse cx={57} cy={52} rx={4.8} ry={3.8} fill='#fff' stroke='#b2cddd' />
            <Ellipse cx={55} cy={52} rx={1.8} ry={2.3} fill='#7098b1' />
          </Svg>
        </View>
      </View>
    </View>
  )
}

export default Desk
