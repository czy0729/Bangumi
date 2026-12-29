/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 月下祈愿月亮
 */
import { View } from 'react-native'
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg'
import { styles } from '../styles'

function Moon() {
  return (
    <View style={styles.moon}>
      <Svg width={220} height={220} viewBox='-110 -110 220 220'>
        <Defs>
          <RadialGradient id='prayerHalo'>
            <Stop offset='0.35' stopColor='#b48eae' stopOpacity={0.36} />
            <Stop offset='0.56' stopColor='#da92c1' stopOpacity={0.12} />
            <Stop offset='1' stopColor='#f595dc' stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id='prayerDisc' x1='0' y1='0' x2='35%' y2='100%'>
            <Stop offset='0' stopColor='#ccb6bc' />
            <Stop offset='0.6' stopColor='#a688a5' />
            <Stop offset='1' stopColor='#614e78' />
          </LinearGradient>
        </Defs>
        <Circle r={110} fill='url(#prayerHalo)' />
        <Circle r={48} fill='url(#prayerDisc)' stroke='#c1a0b5' strokeWidth={0.8} />
        <Path
          fill='#be809f'
          opacity={0.17}
          d='M-40 -20q15 -24 40 -24l-7 6 6 4 -19 5 -6 10 -11 4ZM-31 -8l12 -6 6 2 2 11 8 6 -11 2 -7 -6 -6 2ZM7 15l8 -13 10 1 9 -11 8 4 -4 14 -12 4 -3 11 -13 3Z'
        />
        <G fill='none' stroke='#ffe8db'>
          <Circle r={53} strokeWidth={0.6} opacity={0.5} />
          <Circle r={57} strokeDasharray='1 5' opacity={0.38} />
          <Path d='M-60 0l7 -3 7 3 -7 3ZM0 -60l3 7 -3 7 -3 -7Z' fill='#ffdfdf' strokeWidth={0.6} />
        </G>
      </Svg>
    </View>
  )
}

export default Moon
