/*
 * @Author: czy0729
 * @Date: 2026-12-29 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 10:00:00
 *
 * 小圣杯首页金沙涟漪
 */
import { memo } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { G, Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { COLOR_HERO_SAND } from '@tinygrail/ui'
import { useEdge, useGrain, useWave, useWind } from './hooks'
import { DUNES } from './utils'
import { styles } from './styles'

import type { Props as EdgeProps } from '../snowfall/types'
import type { GrainProps, Props, WaveProps } from './types'

const Wave = observer(function Wave({ state, dune }: WaveProps) {
  const { wave } = useWave({ state, dune })
  const { far, dust, gold, spark } = dune
  const color = _.select(...COLOR_HERO_SAND)
  return (
    <Animated.View style={stl(styles.dune, wave)}>
      <Svg width='100%' height='100%' viewBox='-216 -100 432 200' preserveAspectRatio='none'>
        <G fill='none' stroke={color} strokeLinecap='round'>
          <Path d={dust.path} strokeWidth={far ? 0.72 : 1} opacity={far ? 0.3 : 0.36} />
          <Path d={gold.path} strokeWidth={far ? 1 : 1.36} opacity={far ? 0.52 : 0.66} />
          <Path d={spark.path} strokeWidth={far ? 1.32 : 1.8} opacity={far ? 0.78 : 0.98} />
        </G>
      </Svg>
    </Animated.View>
  )
})

function Grain(props: GrainProps) {
  const slide = useGrain(props)
  return <Animated.View style={stl(styles.grain, slide)} />
}

export const GoldEdge = memo(function GoldEdge(props: EdgeProps) {
  const { edge, contact, onLayout } = useEdge(props)
  return (
    <Animated.View style={stl(styles.edge, edge)} onLayout={onLayout}>
      {[0, 1, 2, 3, 4, 5].map(index => (
        <Grain key={index} index={index} contact={contact} />
      ))}
    </Animated.View>
  )
})

function GoldRipples({ clock }: Props) {
  const state = useWind(clock)
  return (
    <View style={styles.plane} pointerEvents='none' accessible={false}>
      {DUNES.map(dune => (
        <Wave key={`${dune.far}-${dune.phase}`} state={state} dune={dune} />
      ))}
    </View>
  )
}

export default memo(GoldRipples)
