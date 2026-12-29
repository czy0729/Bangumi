/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 千年花野：斜阳下的苍月草与飞花
 */
import { memo, useMemo } from 'react'
import Animated from 'react-native-reanimated'
import Svg, {
  Circle,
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
import { useMeadow, usePetals } from './hooks'
import { meadow } from './utils'
import { styles } from './styles'

import type { SeededSceneProps } from '../backdrop/types'

const WIDE = { width: '100%', height: '100%', preserveAspectRatio: 'none' } as const
const LIGHTS = {
  gold: '#fff6b6',
  peach: '#ffc597',
  mint: '#97f9e2',
  lilac: '#8676dc',
  pearl: '#ffffff'
}

function Petals({
  motion,
  group
}: {
  motion: ReturnType<typeof useMeadow>
  group: ReturnType<typeof meadow>['petals'][number]
}) {
  const animated = usePetals(motion, group.phase, group.duration)
  return (
    <Animated.View style={stl(styles.petals, animated)} renderToHardwareTextureAndroid>
      <Svg {...WIDE} viewBox='0 0 432 252'>
        <Path d={group.d} fill='#629fe5' />
        <Path d={group.d} transform='translate(1 -2)' fill='#bee8ff' opacity={0.58} />
      </Svg>
    </Animated.View>
  )
}

function Meadow(props: SeededSceneProps) {
  const { seed } = props
  const motion = useMeadow(props)
  const scene = useMemo(() => meadow(seed), [seed])
  return (
    <>
      <Svg {...WIDE} viewBox='0 0 432 420'>
        <Defs>
          <LinearGradient id='flowerSky' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#75bce7' />
            <Stop offset='.32' stopColor='#a7e1f2' />
            <Stop offset='.52' stopColor='#e5f8f6' />
            <Stop offset='.53' stopColor='#c4e4f8' />
            <Stop offset='.62' stopColor='#a3c9ec' />
            <Stop offset='.70' stopColor='#94b5de' />
            <Stop offset='.81' stopColor='#bdd6ef' />
            <Stop offset='.92' stopColor='#dce8f4' />
            <Stop offset='1' stopColor='#e3e8ee' />
          </LinearGradient>
          <RadialGradient id='flowerCloud'>
            <Stop offset='0' stopColor='#fff' />
            <Stop offset='1' stopColor='#fff' stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={432} height={420} fill='url(#flowerSky)' />
        <G fill='url(#flowerCloud)' opacity={0.6}>
          <Ellipse cx={44} cy={61} rx={116} ry={43} />
          <Ellipse cx={28} cy={136} rx={82} ry={11} />
          <Ellipse cx={395} cy={160} rx={102} ry={14} />
          <Ellipse cx={206} cy={202} rx={169} ry={82} />
        </G>
        <Path d={scene.dust} stroke='#fff' strokeWidth={1.25} strokeLinecap='round' opacity={0.8} />
        <Path
          d='M66 95l1 5 3 1 -3 1 -1 5 -1 -5 -3 -1 3 -1ZM369 165l1 5 4 1 -4 1 -1 5 -1 -5 -4 -1 4 -1Z'
          fill='#fff'
        />
        <Path
          d='M0 223Q51 219 99 225L178 222L203 219L214 214L226 218L265 223Q365 226 432 219V232Q368 241 310 236T180 238T0 234Z'
          fill='#b6dbf4'
        />
        <Path
          d='M0 247Q46 236 123 251T260 252T432 237V261Q376 253 308 271T139 266T0 270Z'
          fill='#729bd0'
          opacity={0.19}
        />
      </Svg>
      <Animated.View style={stl(styles.field, motion.far)} renderToHardwareTextureAndroid>
        <Svg {...WIDE} viewBox='0 0 464 126'>
          <G strokeLinecap='round'>
            {scene.far.map(({ color, d }, i) => (
              <Path key={color} d={d} stroke={color} strokeWidth={2 + (i % 3)} opacity={0.44} />
            ))}
          </G>
        </Svg>
      </Animated.View>
      <Animated.View style={stl(styles.field, motion.near)} renderToHardwareTextureAndroid>
        <Svg {...WIDE} viewBox='0 0 464 126'>
          {scene.near.map(({ color, d }) => (
            <Path
              key={color}
              d={d}
              fill={color}
              stroke={color}
              strokeLinecap='round'
              strokeWidth={1.5}
              opacity={0.36}
            />
          ))}
          {scene.flowers.map(({ x, y, size, color, angle }) => (
            <G key={x} transform={`translate(${x} ${y}) scale(${size})`} opacity={0.68}>
              <Path d='M0 0Q-4 7 -2 16Q-2 8 11 7Q5 14 -2 16L0 0' fill='#66aeb4' opacity={0.64} />
              <G transform={`rotate(${angle})`}>
                <Path
                  d='M0 -7C-9 -15 -12 -3 -7 -2C-17 2 -9 12 -4 6C-3 16 9 11 6 5C15 7 15 -5 6 -4C10 -12 1 -15 0 -7Z'
                  fill={color}
                />
                <Path
                  d='M0 0L-6 -6L0 -2L4 -9L2 -2L9 0L2 1L3 8L0 2L-7 5Z'
                  fill='#ddffff'
                  opacity={0.8}
                />
                <Circle r={1.45} fill='#fff5c2' />
              </G>
            </G>
          ))}
        </Svg>
      </Animated.View>
      <Animated.View style={stl(styles.light, motion.light)} renderToHardwareTextureAndroid>
        <Svg {...WIDE} viewBox='-16 0 464 420'>
          <Defs>
            {Object.entries(LIGHTS).map(([name, color]) => (
              <RadialGradient key={name} id={`meadow-${name}`}>
                <Stop offset='0' stopColor={color} />
                <Stop offset='1' stopColor={color} stopOpacity={0} />
              </RadialGradient>
            ))}
            <LinearGradient id='meadowRay' x2='0' y2='100%'>
              <Stop offset='0' stopColor='#ffdfad' stopOpacity={0.07} />
              <Stop offset='.45' stopColor='#fff4d7' stopOpacity={0.26} />
              <Stop offset='1' stopColor='#ffefdf' stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Ellipse cx={scene.sun} cy={38} rx={165} ry={135} fill='url(#meadow-pearl)' />
          <Ellipse cx={scene.sun} cy={38} rx={82} ry={83} fill='url(#meadow-gold)' opacity={0.75} />
          <G transform={`translate(${scene.sun - 356} 0)`}>
            <Path
              d='M318 0H344L24 278H-21ZM354 0H415L147 290H38ZM426 0H445L207 271H175Z'
              fill='url(#meadowRay)'
            />
            <Ellipse cx={305} cy={129} rx={87} ry={69} fill='url(#meadow-peach)' opacity={0.29} />
          </G>
          <Ellipse cx={41} cy={187} rx={123} ry={92} fill='url(#meadow-mint)' opacity={0.46} />
          <Ellipse cx={348} cy={281} rx={99} ry={47} fill='url(#meadow-lilac)' opacity={0.39} />
          <Ellipse cx={81} cy={253} rx={81} ry={42} fill='url(#meadow-gold)' opacity={0.29} />
          <Ellipse cx={216} cy={248} rx={157} ry={77} fill='url(#meadow-pearl)' />
          <Ellipse cx={216} cy={253} rx={91} ry={49} fill='url(#meadow-pearl)' opacity={0.69} />
          {scene.glints.map(({ x, y, r }, i) => (
            <Circle
              key={i}
              cx={x}
              cy={y}
              r={r}
              fill={i % 4 ? 'url(#meadow-pearl)' : 'url(#meadow-peach)'}
              opacity={0.72}
            />
          ))}
        </Svg>
      </Animated.View>
      {scene.petals.map((group, i) => (
        <Petals key={i} group={group} motion={motion} />
      ))}
    </>
  )
}

export default memo(Meadow)
