/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 选中星芒标记
 */
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { STAR_FACET_PATH, STAR_PATH } from '../../mark'
import { memoStyles } from './styles'

function OrbitMark() {
  const styles = memoStyles()
  return (
    <View style={styles.indicator} pointerEvents='none'>
      <Svg width={9} height={9} viewBox='0 0 12 12'>
        <Path d={STAR_PATH} fill={styles.crystal.color} />
        <Path d={STAR_FACET_PATH} fill={styles.facet.color} fillOpacity={styles.facet.opacity} />
      </Svg>
    </View>
  )
}

export default observer(OrbitMark)
