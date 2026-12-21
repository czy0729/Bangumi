/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 选中星轨标记
 */
import { View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { memoStyles } from './styles'

function OrbitMark() {
  const styles = memoStyles()
  return (
    <View style={styles.indicator} pointerEvents='none'>
      <Svg width={40} height={11} viewBox='0 0 40 11' fill='none'>
        <Path d='M0 5.5 14 4.5V6.5Z M40 5.5 26 4.5V6.5Z' fill={styles.crystal.color} />
        <Circle cx={20} cy={5.5} r={4.7} stroke={styles.crystal.color} strokeWidth={0.9} />
        <Path d='M20 0 21.5 4 25 5.5 21.5 7 20 11 18.5 7 15 5.5 18.5 4Z' fill={styles.crystal.color} />
      </Svg>
    </View>
  )
}

export default observer(OrbitMark)
