/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 月下祈愿：钟楼与屋顶上的少女
 */
import { memo } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import { Circle, Path, Svg } from 'react-native-svg'
import { stl } from '@utils'
import { usePrayer } from './hooks'
import { WIDE } from './ds'
import Girl from './girl'
import Moon from './moon'
import Rooftop from './rooftop'
import Sky from './sky'
import Tower from './tower'
import { styles } from './styles'

import type { Props } from './types'

const Stroke = Animated.createAnimatedComponent(Path)

function Prayer(props: Props) {
  const { clouds, ribbon, head, lock, star, mist, birds, train, windows, shadow, fence } =
    usePrayer(props)
  return (
    <View style={styles.scene} pointerEvents='none' accessible={false}>
      <View style={styles.skyline}>
        <Sky />
        <Moon />
        <Animated.View style={stl(styles.clouds, clouds)} renderToHardwareTextureAndroid>
          <Svg {...WIDE} viewBox='0 0 480 104'>
            <Path
              fill='#af8fb9'
              opacity={0.3}
              d='M0 28Q22 18 45 23Q70 15 96 21L152 24L96 26L54 31L0 34ZM247 64Q291 62 316 54Q338 48 350 53L387 51L365 57L320 60L294 64ZM380 76L429 68Q455 59 480 64V76Z'
            />
            <Path
              fill='#524675'
              opacity={0.48}
              d='M0 66Q22 58 53 65L129 66L61 72L0 71ZM285 37L352 32Q365 27 380 31L412 33L371 36ZM328 68L407 58Q431 50 456 54L480 48V61L423 60L391 65Z'
            />
          </Svg>
        </Animated.View>
        <Animated.View style={stl(styles.mist, mist)}>
          <Svg width={200} height={78}>
            <Path
              fill='#282748'
              d='M0 45Q42 42 61 29Q90 17 107 24Q135 14 159 27L200 34Q153 36 118 46Q87 55 67 51Z'
            />
            <Path fill='#383058' d='M14 59Q78 54 110 50Q148 39 185 47L130 53L94 61Z' />
          </Svg>
        </Animated.View>
        <Animated.View style={stl(styles.train, train)}>
          <Svg width={58} height={6}>
            <Path fill='#191b35' d='M0 6L3 1H55L58 6Z' />
            <Path
              stroke='#e9bf9b'
              strokeWidth={1.6}
              d='M4 3h3m2 0h3m2 0h3m5 0h3m2 0h3m2 0h3m5 0h3m2 0h3m2 0h3'
            />
          </Svg>
        </Animated.View>
        <Tower />
        <Animated.View style={stl(styles.birds, birds)}>
          <Svg width={32} height={16}>
            <Path
              fill='#14172c'
              d='M0 4Q4 3 6 6Q8 2 12 2Q8 4 6 9Q4 5 0 4ZM13 10Q17 9 18 12Q20 9 23 10Q20 11 18 15Q16 11 13 10ZM24 4Q26 2 28 5Q30 2 32 3L28 7Z'
            />
          </Svg>
        </Animated.View>
        <View style={styles.roof} renderToHardwareTextureAndroid>
          <Rooftop />
        </View>
        <View style={styles.windows}>
          <Svg {...WIDE} viewBox='0 140 432 50'>
            <Stroke animatedProps={windows} stroke='#dfac94' strokeWidth={2} opacity={0.65} />
            <Stroke animatedProps={shadow} fill='#c99991' fillRule='evenodd' />
          </Svg>
        </View>
        <View style={styles.fence}>
          <Svg {...WIDE} viewBox='0 188 432 16'>
            <Stroke animatedProps={fence} fill='#efafcf' stroke='#ffc5d6' strokeWidth={0.7} />
          </Svg>
        </View>
        <Girl head={head} lock={lock} star={star} />
        <Animated.View style={stl(styles.ribbon, ribbon)} renderToHardwareTextureAndroid>
          <Svg width={54} height={32}>
            <Path fill='#e79cba' d='M52 16C33 23 29 5 3 14L9 15L6 19C24 9 34 28 52 16Z' />
            <Path fill='#f8bacc' d='M51 16C39 16 28 27 12 22L16 26L12 28Q26 29 51 16Z' />
            <Circle cx={51} cy={16} r={2.2} fill='#ffe1c2' />
          </Svg>
        </Animated.View>
        <View style={styles.veil} />
      </View>
    </View>
  )
}

export default memo(Prayer)
