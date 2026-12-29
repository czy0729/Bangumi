/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 月下祈愿夜空与星点
 */
import {
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Svg,
  Defs
} from 'react-native-svg'
import { WIDE } from '../ds'

function Sky() {
  return (
    <Svg {...WIDE} viewBox='0 0 432 348'>
      <Defs>
        <LinearGradient id='prayerSky' x1='0' y1='0' x2='0' y2='100%'>
          <Stop offset='0' stopColor='#080e16' />
          <Stop offset='0.23' stopColor='#111831' />
          <Stop offset='0.43' stopColor='#323053' />
          <Stop offset='0.6' stopColor='#634360' />
          <Stop offset='1' stopColor='#080e16' />
        </LinearGradient>
        <RadialGradient id='prayerShade'>
          <Stop offset='0' stopColor='#090f24' />
          <Stop offset='0.55' stopColor='#10142c' stopOpacity={0.87} />
          <Stop offset='1' stopColor='#111531' stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width={432} height={348} fill='url(#prayerSky)' />
      <Ellipse cx={216} cy={176} rx={198} ry={172} fill='url(#prayerShade)' />
      <Path
        stroke='#fff0dd'
        strokeLinecap='round'
        strokeWidth={1.4}
        opacity={0.65}
        d='M14 91h0.3M43 68h0.1M67 107h0.2M113 75h0.6M87 125h0.1M130 123h0.2M173 47h0.2M208 82h0.1M249 66h0.3M286 48h0.1M296 113h0.2M337 77h0.3M407 98h0.4'
      />
      <Path
        fill='#ffdfdc'
        d='M89 77l1 5 3 1 -3 1 -1 5 -1 -5 -3 -1 3 -1ZM29 109l0.8 3 2 0.6 -2 0.6 -0.8 3 -0.8 -3 -2 -0.6 2 -0.6ZM276 84l1 4 3 1 -3 1 -1 4 -1 -4 -3 -1 3 -1Z'
      />
    </Svg>
  )
}

export default Sky
