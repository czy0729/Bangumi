/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:50:00
 *
 * 晴空风车持仓卡边草坡
 */
import { memo } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, G, Path } from 'react-native-svg'
import { stl } from '@utils'
import { useFrame } from '../../hooks'
import { useBank } from '../../wheat/hooks'
import { WINDMILL as C } from '../styles'
import { useFlower, useSeed } from './hooks'
import { FLOWERS } from './utils'
import { styles } from './styles'

import type { BankProps } from '../../wheat/types'
import type { FlowerProps, SeedProps } from './types'

function Seed(props: SeedProps) {
  const motion = useSeed(props)
  return (
    <Animated.View style={stl(styles.seed, motion)} renderToHardwareTextureAndroid>
      <Svg width={12} height={14}>
        <Path d='M6 5Q5 9 6 13' stroke={C.stem} strokeWidth={0.85} fill='none' />
        <Path d='M1 4Q6 -1 11 4L6 6Z' fill={C.white} stroke={C.ridge} strokeWidth={0.7} />
        <Path d='M2 3L6 6V1M6 6L10 3' stroke={C.white} fill='none' />
        <Circle cx={6} cy={12} r={1} fill={C.sun} />
      </Svg>
    </Animated.View>
  )
}

function Flower(props: FlowerProps) {
  const { stem, puff } = useFlower(props)
  return (
    <>
      <Animated.View style={stl(styles.flower, stem)}>
        <Svg width={40} height={80}>
          <Path d='M20 40Q16 25 20 14' stroke={C.stem} strokeWidth={1.25} fill='none' />
          <Path d='M20 40Q12 39 6 26Q14 28 20 40Q24 26 33 24Q30 36 20 40' fill={C.stem} />
          <Path d='M18 40Q12 34 1 35Q9 40 18 40M22 40Q27 32 39 32Q31 40 22 40' fill={C.grass} />
          <Circle cx={20} cy={14} r={2.5} fill={C.sun} />
        </Svg>
        <Animated.View
          style={stl(styles.puff, puff)}
          renderToHardwareTextureAndroid
        >
          <Svg width={22} height={22} viewBox='-11 -11 22 22'>
            <Circle r={9} fill={C.white} opacity={0.65} stroke={C.grass} strokeWidth={0.7} />
            <G stroke={C.white} strokeWidth={1.1} fill='none' strokeLinecap='round'>
              {[0, 30, 60, 90, 120, 150].map(rotation => (
                <Path key={rotation} transform={`rotate(${rotation})`} d='M0 -9V9M-1 -9H1M-1 9H1' />
              ))}
            </G>
            <Circle r={1.8} fill={C.sun} />
          </Svg>
        </Animated.View>
      </Animated.View>
      {props.flower.seeds.map((index: number) => (
        <Seed key={index} {...props} index={index} />
      ))}
    </>
  )
}

function Dandelions({ target, ...props }: BankProps) {
  const { bank, width, onLayout } = useBank(target)
  const frame = useFrame(props.clock, 33)
  return (
    <Animated.View style={stl(styles.bank, bank)} onLayout={onLayout}>
      <View style={styles.turf}>
        <Svg width='100%' height='100%' viewBox='0 0 360 11' preserveAspectRatio='none'>
          <Path d='M0 11Q21 1 72 8T212 9Q316 8 332 5T360 11Z' fill={C.grass} />
          <Path d='M0 11Q47 5 105 11M252 11Q314 9 327 6T360 11' fill={C.meadow} />
          <Path
            d='M52 9L48 2L55 8L56 0L59 9L65 5L62 10M311 9L307 3L313 7L318 2L315 9'
            fill={C.stem}
          />
        </Svg>
      </View>
      {FLOWERS.map(flower => (
        <Flower key={flower.offset} {...props} clock={frame} width={width} flower={flower} />
      ))}
    </Animated.View>
  )
}

export default memo(Dandelions)
