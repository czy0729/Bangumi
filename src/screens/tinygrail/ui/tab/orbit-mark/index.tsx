/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23
 *
 * 选中星芒标记
 */
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { stl } from '@utils'
import { STAR_FACET_PATH, STAR_PATH } from '../../mark'
import { memoStyles } from './styles'

import type { StyleProp, ViewStyle } from 'react-native'

function OrbitMark({
  color,
  size = 9,
  style
}: {
  color?: string
  size?: number
  style?: StyleProp<ViewStyle>
}) {
  const styles = memoStyles()
  return (
    <View
      style={stl(styles.indicator, { width: size, height: size }, style)}
      pointerEvents='none'
    >
      <Svg width={size} height={size} viewBox='0 0 12 12'>
        <Path d={STAR_PATH} fill={color ?? styles.crystal.color} />
        <Path d={STAR_FACET_PATH} fill={styles.facet.color} fillOpacity={styles.facet.opacity} />
      </Svg>
    </View>
  )
}

export default observer(OrbitMark)
