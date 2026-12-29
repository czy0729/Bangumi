/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 月下祈愿屋顶与栏杆
 */
import Svg, {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop
} from 'react-native-svg'
import { LACE, WIDE } from '../ds'

function Rooftop() {
  return (
    <Svg {...WIDE} viewBox='0 0 432 348'>
      <Defs>
        <LinearGradient id='prayerRoof' x1='0' y1='0' x2='0' y2='100%'>
          <Stop offset='0' stopColor='#211d37' />
          <Stop offset='0.35' stopColor='#101326' />
          <Stop offset='1' stopColor='#080e16' />
        </LinearGradient>
        <RadialGradient id='prayerMist'>
          <Stop offset='0' stopColor='#101327' />
          <Stop offset='0.58' stopColor='#101327' stopOpacity={0.93} />
          <Stop offset='1' stopColor='#101327' stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Path
        fill='#38365b'
        opacity={0.78}
        d='M0 151L18 141V191H34V180H50V186H80V171L108 161V191H120V182H151V193H244V156L263 162V192H279V178H292V142L309 148V185H330V169H343V204H411V174L432 163V228H0Z'
      />
      <Path
        fill='#bda8d2'
        opacity={0.28}
        d='M10 148L18 143V192H10ZM98 167L108 163V192H98ZM292 144L298 146V187H292ZM421 171L432 165V200H421Z'
      />
      <Path
        stroke='#ffc6c5'
        strokeWidth={0.8}
        opacity={0.48}
        d='M1 156H17M4 160H17M1 164H17M82 176H106M89 179H106M89 183H100M293 151H308M293 155H307M293 163H306M417 179H432M419 183H427'
      />
      <G stroke='#121228' fill='none'>
        <Path d={LACE} strokeWidth={1.35} />
        <Path d='M0 170H432M0 175H432M0 204H432' strokeWidth={2.5} />
        <Path d='M25 163V208M121 163V208M311 163V208M407 163V208' strokeWidth={3.6} />
        <Path stroke='#ffc7cf' opacity={0.7} strokeWidth={0.8} d='M0 168.5H432M0 202H432' />
      </G>
      <Path
        fill='#17142b'
        d='M25 154l4 8 -4 5 -4 -5ZM121 154l4 8 -4 5 -4 -5ZM311 154l4 8 -4 5 -4 -5ZM407 154l4 8 -4 5 -4 -5Z'
      />
      <Rect y={205} width={432} height={143} fill='url(#prayerRoof)' />
      <Path stroke='#84708a' opacity={0.45} strokeWidth={0.8} d='M0 211H432M0 214H432' />
      <Ellipse cx={216} cy={199} rx={145} ry={96} fill='url(#prayerMist)' />
    </Svg>
  )
}

export default Rooftop
