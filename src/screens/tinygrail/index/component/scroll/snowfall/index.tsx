/*
 * @Author: czy0729
 * @Date: 2026-12-29 20:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 20:00:00
 *
 * 小圣杯首页飘雪与积雪
 */
import { memo } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg'
import { stl } from '@utils'
import { COLOR_HERO_SILVER, FACET } from '@tinygrail/ui'
import { useFlake, useShade, useSnow } from './hooks'
import { BANK_HEIGHT, FLAKES, WIDTH } from './utils'
import { styles } from './styles'

import type { FlakeProps, Props, ShadeProps } from './types'

const AnimatedPath = Animated.createAnimatedComponent(Path)
const VIEW_BOX = `0 0 ${WIDTH} ${BANK_HEIGHT}`
const SHADES = [
  [0.06, 28],
  [0.17, 40],
  [0.3, 32],
  [0.41, 35],
  [0.55, 43],
  [0.68, 30],
  [0.8, 39],
  [0.93, 31]
] as const

function Shade({ index, ...props }: ShadeProps) {
  const shade = useShade({ ...props, index })
  return (
    <Animated.View style={stl(styles.shade, shade)} renderToHardwareTextureAndroid>
      <Svg width={140} height={16} viewBox='-70 -8 140 16'>
        <Defs>
          <RadialGradient id={`snowShade${index}`} cx='50%' cy='50%' r='50%'>
            <Stop offset='0%' stopColor={COLOR_HERO_SILVER[0]} />
            <Stop offset='58%' stopColor={COLOR_HERO_SILVER[0]} stopOpacity={0.38} />
            <Stop offset='100%' stopColor={COLOR_HERO_SILVER[0]} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={0} cy={0} rx={70} ry={8} fill={`url(#snowShade${index})`} />
      </Svg>
    </Animated.View>
  )
}

function Flake(props: FlakeProps) {
  const motion = useFlake(props)
  return <Animated.View style={stl(styles.flake, motion)} />
}

function Snowfall(props: Props) {
  const { onLayout, position, slope, crumbs, ...snow } = useSnow(props)
  return (
    <View style={styles.bank} onLayout={onLayout}>
      {FLAKES.map(index => (
        <Flake key={index} {...snow} index={index} />
      ))}
      <Animated.View style={stl(styles.slope, position)}>
        {SHADES.map(([x, radius], index) => (
          <Shade
            key={x}
            index={index}
            x={x}
            radius={radius}
            width={snow.width}
            depth={snow.depth}
          />
        ))}
        <Svg width='100%' height='100%' viewBox={VIEW_BOX} preserveAspectRatio='none'>
          <AnimatedPath animatedProps={slope} fill={FACET.color} />
          <AnimatedPath
            animatedProps={crumbs}
            fill={FACET.color}
            stroke={COLOR_HERO_SILVER[0]}
            strokeWidth={0.6}
            strokeOpacity={0.32}
          />
        </Svg>
      </Animated.View>
    </View>
  )
}

export default memo(Snowfall)
