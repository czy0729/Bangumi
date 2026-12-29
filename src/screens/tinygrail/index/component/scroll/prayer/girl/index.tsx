/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 月下祈愿屋顶少女
 */
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Stop } from 'react-native-svg'
import { stl } from '@utils'
import { styles } from '../styles'

import type { GirlProps } from '../types'

function Girl({ head, lock, star }: GirlProps) {
  return (
    <View style={styles.girl}>
      <Svg width={102} height={126}>
        <Ellipse cx={54} cy={99} rx={44} ry={4} fill='#0b0e20' opacity={0.75} />
        <Path
          fill='#18152e'
          stroke='#b780a3'
          strokeWidth={0.7}
          d='M45 56Q36 59 34 70L29 87L20 94L30 96L43 80L70 88L80 97H91L88 94L81 92L72 72Q70 58 63 56Z'
        />
        <Path
          fill='#38264d'
          stroke='#f3adc6'
          strokeWidth={1}
          d='M45 58Q43 70 38 76Q34 85 13 93L26 95Q29 102 40 99Q47 104 56 100Q65 104 71 99Q81 101 85 96L92 93Q70 85 68 76L64 58Z'
        />
        <Path
          fill='#825078'
          d='M42 76Q38 90 24 94L37 92L35 96Q44 90 46 77ZM51 77L45 95L53 93L58 96L56 77ZM63 76Q68 88 74 93L68 93L65 96Z'
        />
        <Path
          stroke='#ffbfd2'
          strokeWidth={1.3}
          fill='none'
          d='M18 91Q26 91 30 95Q37 93 42 96Q51 94 56 97Q66 94 70 96Q78 93 82 95L89 92'
        />
        <Path fill='#b988aa' d='M35 59L48 53L60 53L72 59L65 73L54 80L41 71Z' />
        <Path
          fill='#29203f'
          stroke='#ffc7ce'
          strokeWidth={0.85}
          d='M34 60L51 54L61 54L72 59L67 68L54 77L40 68Z'
        />
        <Path fill='#ffc7d7' d='M57 65a5 5 0 1 1 -5 -7a4 4 0 1 0 5 7ZM54 68l2 3 -2 3 -2 -3Z' />
        <Path fill='#de93b1' d='M51 64Q44 54 37 57L40 64L38 71Q45 72 51 65Z' />
        <Path stroke='#d8b1b9' strokeWidth={1.2} fill='none' d='M73 72L81 91L88 94' />
      </Svg>
      <Animated.View style={stl(styles.head, head)}>
        <Animated.View style={stl(styles.lock, lock)}>
          <Svg width={32} height={26}>
            <Path
              fill='#352a50'
              stroke='#946286'
              strokeWidth={0.7}
              d='M29 2Q23 18 1 15Q13 24 31 13Z'
            />
          </Svg>
        </Animated.View>
        <Svg width={62} height={52} viewBox='20 10 62 52'>
          <Defs>
            <LinearGradient id='prayerHair' x1='0' y1='0' x2='100%' y2='60%'>
              <Stop offset='0' stopColor='#211b3d' />
              <Stop offset='0.7' stopColor='#493461' />
              <Stop offset='1' stopColor='#a46894' />
            </LinearGradient>
          </Defs>
          <Path
            fill='url(#prayerHair)'
            stroke='#d18cb3'
            strokeWidth={0.85}
            d='M67 50L73 53Q66 57 60 55Q54 62 40 57L45 54Q34 60 22 55Q35 53 36 40Q34 19 50 16Q64 11 72 25Q76 31 73 40Q70 48 78 49Q73 52 67 50Z'
          />
          <Path
            fill='#241b3f'
            d='M43 34Q47 48 27 58Q41 58 48 46Q48 54 40 59Q57 57 56 41Q59 51 53 58Q64 57 65 40Q58 47 43 34Z'
          />
          <Path
            stroke='#ffe2d0'
            strokeLinecap='round'
            strokeWidth={1.4}
            fill='none'
            d='M48 17Q59 12 67 20Q74 26 73 34M74 40Q72 45 78 48'
          />
          <Path
            fill='#bb8da9'
            d='M41 27Q48 20 61 24L57 26L52 25L49 28L48 26ZM65 23L67 28L72 29L67 30L65 35L64 30L59 29L64 28Z'
          />
        </Svg>
        <Animated.View style={stl(styles.star, star)}>
          <Svg width={18} height={14}>
            <Circle cx={9} cy={7} r={6} fill='#ffd1df' opacity={0.24} />
            <Path fill='#ffefd6' d='M9 0l1.5 5.5L18 7l-7.5 1.5L9 14L7.5 8.5L0 7l7.5 -1.5Z' />
          </Svg>
        </Animated.View>
      </Animated.View>
    </View>
  )
}

export default Girl
