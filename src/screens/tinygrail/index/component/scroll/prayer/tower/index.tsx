/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 月下祈愿钟楼
 */
import { View } from 'react-native'
import Svg, { Circle, G, Path } from 'react-native-svg'
import { useDial } from '../hooks'
import { TICKS } from '../ds'
import { styles } from '../styles'

function Tower() {
  const { hour, minute, chime } = useDial()
  return (
    <View style={styles.tower}>
      <Svg width={80} height={170}>
        <Path
          fill='#18162f'
          d='M17 170V116H21V82L17 79H23V71H21L29 54L37 38L43 10L49 38L57 54L65 71H63V79H69L65 82V116H69V170Z'
        />
        <Path fill='#393052' d='M43 18L28 70H21L36 38ZM23 83H28V115H23ZM21 120H26V167H21Z' />
        <Path
          fill='#12152c'
          d='M17 79L20 44L24 79ZM62 79L66 44L69 79ZM13 170V131L18 103L22 131V170ZM64 170V131L68 103L73 131V170Z'
        />
        <Path stroke='#16142a' strokeWidth={1.2} d='M43 0V30M39 7H47M20 37V60M66 37V60' />
        <Path
          stroke='#dbabaf'
          strokeWidth={0.8}
          opacity={0.72}
          fill='none'
          d='M43 24L35 66M24 72H62M18 80H67M18 116H68M19 119H67M23 86V113M25 86V113M61 86V113'
        />
        <Path
          fill={chime ? '#ffcf98' : '#654e67'}
          d='M39 66V56L41 53V66ZM45 66V53L47 56V66ZM31 146V129L34 125V146ZM40 146V129L43 125V146ZM49 146V129L52 125V146Z'
        />
        <G x={43} y={98}>
          <Circle r={16.5} stroke='#ae898e' strokeWidth={0.8} fill='#251c37' />
          <Circle r={14} fill='#c29d91' />
          <G stroke='#251d37' strokeWidth={1.2}>
            {TICKS.map(angle => (
              <Path key={angle} rotation={angle} d='M0 -13V-10' />
            ))}
            <Path rotation={hour} d='M0 0V-7' strokeLinecap='round' strokeWidth={2} />
            <Path rotation={minute} d='M0 0V-11' strokeLinecap='round' strokeWidth={1.4} />
          </G>
          <Circle r={1.7} fill='#3d2640' />
        </G>
      </Svg>
    </View>
  )
}

export default Tower
