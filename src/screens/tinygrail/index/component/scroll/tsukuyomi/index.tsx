/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 月面开演：朱柱与水面灯海
 */
import { memo, useMemo } from 'react'
import Animated from 'react-native-reanimated'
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
import { stl } from '@utils'
import { useDistantLights, useLantern, useTsukuyomi } from './hooks'
import { river } from './utils'
import { styles } from './styles'

import type { SeededSceneProps } from '../backdrop/types'
import type { LanternProps } from './hooks'

const WIDE = { width: '100%', height: '100%', preserveAspectRatio: 'none' } as const

function DistantLights({
  frame,
  group,
  index
}: Pick<LanternProps, 'frame'> & {
  group: ReturnType<typeof river>['lights'][number]
  index: number
}) {
  const animated = useDistantLights(frame, index)
  const { color, horizon, d } = group
  return (
    <Animated.View style={stl(styles.distant, animated)} renderToHardwareTextureAndroid>
      <Svg {...WIDE} viewBox='0 210 432 52'>
        <G stroke={color} strokeLinecap='round'>
          <Path d={horizon} strokeWidth={4} opacity={0.21} />
          <Path d={horizon} strokeWidth={1.15} />
          <Path d={d} strokeWidth={5 + index} opacity={0.13} />
          <Path d={d} strokeWidth={1.6} />
          <Path d={d} strokeWidth={1.4} opacity={0.36} transform='translate(0 6)' />
        </G>
      </Svg>
    </Animated.View>
  )
}

function Lantern(props: LanternProps) {
  const animated = useLantern(props)
  const { x, y, color, reflection, brightness } = props.lamp
  const id = `flame-${Math.round(x)}-${Math.round(y)}`
  return (
    <Animated.View
      style={stl(styles.lantern, { left: `${x / 4.32}%`, top: `${y / 4.2}%` } as const, animated)}
      renderToHardwareTextureAndroid
    >
      <Svg width={60} height={64} viewBox='-30 -30 60 64'>
        <Defs>
          <RadialGradient id={id}>
            <Stop offset='0' stopColor='#fff9e2' stopOpacity={0.97} />
            <Stop offset='.38' stopColor={color} stopOpacity={0.45} />
            <Stop offset='1' stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cy={-2} rx={28 * brightness} ry={28 * brightness} fill={`url(#${id})`} />
        <Path d='M-4 -10H4V0H-4ZM-5 3H5L3 5H-3Z' fill={color} />
        <Path d='M-3 -9H1V0H-3Z' fill='#fffbe3' opacity={brightness} />
        <Path d='M-6 1H6' stroke='#2d2025' strokeWidth={1.6} />
        <Path d={reflection} stroke={color} strokeWidth={1.35} opacity={0.78} />
      </Svg>
    </Animated.View>
  )
}

function Tsukuyomi(props: SeededSceneProps) {
  const { seed } = props
  const motion = useTsukuyomi(props)
  const scene = useMemo(() => river(seed), [seed])
  return (
    <>
      <Svg {...WIDE} viewBox='0 0 432 420'>
        <Defs>
          <LinearGradient id='nightRiver' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#0c1025' />
            <Stop offset='.31' stopColor='#192540' />
            <Stop offset='.46' stopColor='#303858' />
            <Stop offset='.515' stopColor='#514961' />
            <Stop offset='.529' stopColor='#66525a' />
            <Stop offset='.55' stopColor='#222940' />
            <Stop offset='.74' stopColor='#10162b' />
            <Stop offset='1' stopColor='#080e16' />
          </LinearGradient>
          <RadialGradient id='nightMist'>
            <Stop offset='0' stopColor='#7183ae' stopOpacity={0.24} />
            <Stop offset='1' stopColor='#7183ae' stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={432} height={420} fill='url(#nightRiver)' />
        <Ellipse cx={344} cy={135} rx={184} ry={108} fill='url(#nightMist)' />
        <Ellipse cx={57} cy={164} rx={128} ry={64} fill='url(#nightMist)' />
        <Path d={scene.stars} stroke='#d7e2fa' strokeLinecap='round' opacity={0.49} />
        <Path d='M336 99l1 4 3 1 -3 1 -1 4 -1 -4 -3 -1 3 -1Z' fill='#dce7ff' opacity={0.78} />
        <Path d={scene.water} stroke='#7185af' opacity={0.12} />
      </Svg>
      {scene.lights.map((group, i) => (
        <DistantLights key={group.color} frame={motion.farFrame} group={group} index={i} />
      ))}
      {scene.far.map((lamp, i) => (
        <Lantern key={i} lamp={lamp} frame={motion.farFrame} pull={motion.pull} />
      ))}
      <Svg {...WIDE} style={styles.pillars} viewBox='0 0 432 420'>
        <Defs>
          <LinearGradient id='vermilion' x2='100%' y2='0'>
            <Stop offset='0' stopColor='#120e1d' />
            <Stop offset='.85' stopColor='#692229' />
            <Stop offset='1' stopColor='#903b34' />
          </LinearGradient>
          <LinearGradient id='lintel' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#210e20' />
            <Stop offset='.69' stopColor='#75242a' />
            <Stop offset='1' stopColor='#a44137' />
          </LinearGradient>
        </Defs>
        {[0, 1].map(i => (
          <G key={i} transform={i ? 'translate(432 0) scale(-1 1)' : undefined}>
            <Path d='M32 0H52L47 174H25Z' fill='url(#vermilion)' />
            <Path d='M25 173H47L45 264H21Z' fill='#090c1a' />
            <Path d='M25 173H47M16 265H51M20 269H44' stroke='#bc8655' opacity={0.6} />
            <Path
              d='M22 268H44M24 272H46M20 277H43M22 283H48M18 289H43M23 296H45M20 303H40'
              stroke='#040815'
              strokeWidth={4}
              opacity={0.68}
            />
          </G>
        ))}
        <Path d='M0 0H432V10Q356 35 216 35T0 10Z' fill='#170e1e' />
        <Path d='M0 0H432V5Q356 28 216 28T0 5Z' fill='url(#lintel)' />
        <Path d='M0 5Q76 28 216 28T432 5' fill='none' stroke='#cf7655' opacity={0.6} />
      </Svg>
      {scene.near.map((lamp, i) => (
        <Lantern key={i} lamp={lamp} frame={motion.frame} pull={motion.pull} />
      ))}
    </>
  )
}

export default memo(Tsukuyomi)
