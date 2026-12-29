/*
 * @Author: czy0729
 * @Date: 2026-12-29 14:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 14:00:00
 *
 * 深空星尘层
 */
import { memo } from 'react'
import { View } from 'react-native'
import Animated, { useAnimatedProps } from 'react-native-reanimated'
import Svg, { G, Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { useFrame } from '../hooks'
import { STAR_GROUPS } from './utils'
import { styles } from './styles'

import type { Props, StarRole, TwinkleProps } from './types'

const AnimatedPath = Animated.createAnimatedComponent(Path)

function Twinkle({ clock, group, color }: TwinkleProps) {
  const { rate, mod, phase, sharp, base, peak, width } = group
  const props = useAnimatedProps(() => {
    const t = clock.value / 1000
    const a = Math.sin(t * rate + phase)
    const b = Math.sin(t * rate * mod + phase * 1.7)
    const wave = Math.max(0, a * 0.62 + b * 0.38)
    return { opacity: base + (peak - base) * wave ** sharp }
  })
  return (
    <AnimatedPath
      animatedProps={props}
      d={group.path}
      stroke={color}
      strokeWidth={width}
      strokeLinecap='round'
      fill='none'
    />
  )
}

function Starfield({ clock }: Props) {
  // 星空闪烁变化慢，按 50ms 步进减少 SVG 属性更新频率。
  const frame = useFrame(clock, 50)
  const palette: Record<StarRole, string> = {
    deepBlue: _.select('#7e98ba', '#9fc0ff'),
    deepViolet: _.select('#8b85ad', '#cfc4ff'),
    dustSilver: _.select('#8998ad', '#dbe7ff'),
    dustGold: _.select('#b3976e', '#ffdca8'),
    brightWarm: _.select('#b8853f', '#fff1d2'),
    brightCool: _.select('#7f9bc2', '#eaf3ff')
  }
  return (
    <View style={styles.field} pointerEvents='none' accessible={false}>
      <Svg width='100%' height='100%' viewBox='-216 -260 432 360' preserveAspectRatio='none'>
        <G fill='none'>
          {STAR_GROUPS.map(group => (
            <Twinkle key={group.id} clock={frame} group={group} color={palette[group.role]} />
          ))}
        </G>
      </Svg>
    </View>
  )
}

export default memo(observer(Starfield))
