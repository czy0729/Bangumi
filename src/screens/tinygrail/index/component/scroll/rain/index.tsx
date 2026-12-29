/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:50:00
 *
 * 雨夜霓虹：街区天际线、路面积水与卡边水花
 */
import { memo } from 'react'
import { View } from 'react-native'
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
import { observer } from 'mobx-react'
import { stl } from '@utils'
import { useFrame } from '../hooks'
import { memoStyles as menuStyles } from '../../menu-item/styles'
import { memoStyles as gridStyles } from '../../menus/styles'
import { useBank } from '../wheat/hooks'
import { useGutters, useRain, useSplash } from './hooks'
import { clouds, current, rainSheet, reflection } from './utils'
import { LIGHTS, OVERLAP, RAIN as color, TILE, styles } from './styles'

import type { Props, SplashProps } from './types'

const Stroke = Animated.createAnimatedComponent(Path)
const SHEETS = {
  far: rainSheet(TILE, false),
  near: rainSheet(TILE, true),
  west: rainSheet(TILE, true, 1),
  east: rainSheet(TILE, true, 2)
}
const HIGH = clouds(false)
const LOW = clouds(true)
const WAVES = current()
const REFLECTIONS = LIGHTS.map(({ x, color, depth }) => ({
  x,
  color,
  path: reflection(x, depth)
}))

function Rain(props: Props) {
  const { sky, pool, shower, far, near, rings, shimmer, surface, high, low, windows } =
    useRain(props)
  return (
    <View style={styles.scene} pointerEvents='none' accessible={false}>
      <Animated.View style={stl(styles.sky, sky)}>
        <View style={styles.fill} renderToHardwareTextureAndroid>
          <Svg width='100%' height='100%' viewBox='0 0 432 320' preserveAspectRatio='none'>
            <Defs>
              <LinearGradient id='rainSky' x1='0' y1='0' x2='0' y2='100%'>
                <Stop offset='0' stopColor='#0a1020' />
                <Stop offset='0.55' stopColor='#232943' />
                <Stop offset='0.86' stopColor='#4c4562' />
                <Stop offset='1' stopColor='#8b667e' />
              </LinearGradient>
              {LIGHTS.filter(light => light.x === 61 || light.x === 354).map(light => (
                <RadialGradient id={`lamp${light.x}`} key={light.x}>
                  <Stop offset='0' stopColor={light.color} stopOpacity={0.63} />
                  <Stop offset='0.35' stopColor={light.color} stopOpacity={0.25} />
                  <Stop offset='1' stopColor={light.color} stopOpacity={0} />
                </RadialGradient>
              ))}
            </Defs>
            <Rect width={432} height={320} fill='url(#rainSky)' />
            <Ellipse cx={49} cy={258} rx={143} ry={133} fill='url(#lamp61)' opacity={0.47} />
            <Ellipse cx={361} cy={255} rx={170} ry={142} fill='url(#lamp354)' opacity={0.54} />
            <Path
              fill='#11182b'
              opacity={0.61}
              d='M0 0H432V83Q398 98 368 92Q329 121 281 107Q224 143 171 132Q139 152 77 143Q38 161 0 158Z'
            />
          </Svg>
        </View>
        <Animated.View style={stl(styles.cloud, styles.high, high)} renderToHardwareTextureAndroid>
          <Svg width='100%' height='100%' viewBox='-65 0 562 102' preserveAspectRatio='none'>
            <Path d={HIGH} fill='#575478' opacity={0.34} />
          </Svg>
        </Animated.View>
        <Animated.View style={stl(styles.cloud, styles.low, low)} renderToHardwareTextureAndroid>
          <Svg width='100%' height='100%' viewBox='-65 0 562 102' preserveAspectRatio='none'>
            <Path d={LOW} fill='#22273f' opacity={0.58} />
          </Svg>
        </Animated.View>
        <Animated.View style={stl(styles.sheet, far)} renderToHardwareTextureAndroid>
          <Svg
            width='100%'
            height='100%'
            viewBox={`0 0 640 ${TILE * 4}`}
            preserveAspectRatio='none'
          >
            <Path d={SHEETS.far} stroke={color.mist} strokeWidth={0.66} />
          </Svg>
        </Animated.View>
        <View style={styles.skyLayer} renderToHardwareTextureAndroid>
          <Svg width='100%' height='100%' viewBox='0 0 432 320' preserveAspectRatio='none'>
            <Defs>
              <RadialGradient id='cityVeil'>
                <Stop offset='0' stopColor='#0e1326' stopOpacity={0.82} />
                <Stop offset='0.67' stopColor='#13182d' stopOpacity={0.54} />
                <Stop offset='1' stopColor='#151932' stopOpacity={0} />
              </RadialGradient>
              {LIGHTS.map(light => (
                <RadialGradient id={`street${light.x}`} key={light.x}>
                  <Stop offset='0' stopColor={light.color} stopOpacity={0.63} />
                  <Stop offset='0.35' stopColor={light.color} stopOpacity={0.25} />
                  <Stop offset='1' stopColor={light.color} stopOpacity={0} />
                </RadialGradient>
              ))}
            </Defs>
            <Path
              fill='#34364e'
              d={
                'M0 247H18V218H35V222H44V257H51V241H72V235H85V254H104V262H126V249H143V267H154V271H178V257H186V252H195V273H212' +
                'V278H242V258H250V253H267V270H296V246H311V239H324V257H337V224H353V230H362V239H380V218H390V215H407V246H432V320H0Z'
              }
            />
            <Path
              fill='#22263d'
              d={
                'M0 224H12V218H20V225H29V247H42V263H50V250H58V244H70V251H77V276H98V265H113V274H123V284H145V268H160V286H176L189 276L202 285' +
                'H228V291H239V272H257V290H281V266H301V278H312V251H332V260H346V242H368V251H385V263H391V232H418V248H432V320H0Z'
              }
            />
            <Path
              stroke={color.amber}
              strokeWidth={3.1}
              opacity={0.51}
              d='M4 235h5m3 0h3M57 260h4M108 275h3M245 282h4M321 259h5M350 249h4M399 243h7'
            />
            <Stroke animatedProps={windows} stroke={color.amber} strokeWidth={3.1} opacity={0.68} />
            <Path
              fill='#11182a'
              d={
                'M0 264H8V254H16V262H32V268H43V284H58V274H72V284H90V309H103V286H117V292H142V304H167L180 292L194 304' +
                'H222V299H237V308H267V290H283V299H301V283H321V292H339V270H370V282H389V255H414V247H432V320H0Z'
              }
            />
            <G fill='none' stroke='#101627'>
              <Path strokeWidth={3} d='M47 305L45 198M386 296L387 220' />
              <Path strokeWidth={1.5} d='M34 208H56M37 215H54M379 227H398M378 234H395' />
              <Path
                strokeWidth={0.95}
                d='M0 193Q22 206 45 208Q158 252 387 227L432 206M0 202L45 215Q224 261 387 234L432 217M45 215Q110 242 167 235M390 226L432 222M10 218V193M5 199H19M402 232V211M397 215H410'
              />
            </G>
            <Path
              stroke={color.amber}
              strokeWidth={4}
              opacity={0.73}
              d='M6 286h6m2 0h4M60 303h7M110 300h4M306 293h7M365 282h3M418 261h6'
            />
            {LIGHTS.map(({ x, y, color, depth }) => (
              <G key={x}>
                <Ellipse cx={x} cy={y} rx={depth + 14} ry={depth + 28} fill={`url(#street${x})`} />
                <Path
                  stroke={color}
                  strokeWidth={3}
                  strokeLinecap='round'
                  d={depth > 20 ? `M${x} ${y - 9}v17` : `M${x - depth / 2} ${y}h${depth}`}
                />
              </G>
            ))}
            <Ellipse cx={216} cy={205} rx={214} ry={191} fill='url(#cityVeil)' />
          </Svg>
        </View>
      </Animated.View>
      <Animated.View style={stl(styles.pool, pool)}>
        <View style={styles.fill} renderToHardwareTextureAndroid>
          <Svg
            width='100%'
            height='100%'
            viewBox={`0 -${OVERLAP} 432 ${168 + OVERLAP}`}
            preserveAspectRatio='none'
          >
            <Defs>
              <LinearGradient id='rainWater' x1='0' y1='0' x2='0' y2='100%'>
                <Stop offset='0' stopColor='#11182a' stopOpacity={0} />
                <Stop offset='0.07' stopColor='#11182a' />
                <Stop offset='0.19' stopColor='#202139' />
                <Stop offset='0.48' stopColor='#101725' />
                <Stop offset='1' stopColor={color.pavement} />
              </LinearGradient>
              {LIGHTS.map(light => (
                <RadialGradient id={`pool${light.x}`} key={light.x}>
                  <Stop offset='0' stopColor={light.color} stopOpacity={0.29} />
                  <Stop offset='1' stopColor={light.color} stopOpacity={0} />
                </RadialGradient>
              ))}
            </Defs>
            <Rect y={-OVERLAP} width={432} height={168 + OVERLAP} fill='url(#rainWater)' />
            <Path
              fill='#0a1120'
              opacity={0.52}
              d='M0 -4L68 1L90 -2L149 3L214 1L249 4L302 0L351 3L432 -5V4L374 6L295 3L244 7L161 5L96 6L0 2Z'
            />
            {LIGHTS.map(({ x, depth }) => (
              <Ellipse key={x} cx={x} cy={12} rx={depth + 6} ry={26} fill={`url(#pool${x})`} />
            ))}
          </Svg>
        </View>
        <Animated.View style={stl(styles.water, surface)} renderToHardwareTextureAndroid>
          <Svg width='100%' height='100%' viewBox='0 0 432 168' preserveAspectRatio='none'>
            {REFLECTIONS.map(({ x, path, color }) => (
              <Path key={x} d={path} stroke={color} strokeWidth={1.3} strokeLinecap='round' />
            ))}
          </Svg>
        </Animated.View>
        <Animated.View style={stl(styles.water, shimmer)} renderToHardwareTextureAndroid>
          <Svg width='100%' height='100%' viewBox='0 0 432 168' preserveAspectRatio='none'>
            <Path d={WAVES} stroke={color.accent} strokeWidth={1} />
          </Svg>
        </Animated.View>
        <View style={styles.water} renderToHardwareTextureAndroid>
          <Svg width='100%' height='100%' viewBox='0 0 432 168' preserveAspectRatio='none'>
            <Defs>
              <LinearGradient id='rainFade' x1='0' y1='0' x2='0' y2='100%'>
                <Stop offset='0' stopColor={color.pavement} stopOpacity={0} />
                <Stop offset='0.25' stopColor={color.pavement} stopOpacity={0.44} />
                <Stop offset='0.78' stopColor={color.pavement} />
              </LinearGradient>
            </Defs>
            <Rect width={432} height={168} fill='url(#rainFade)' />
          </Svg>
        </View>
        <View style={styles.water}>
          <Svg width='100%' height={40} viewBox='0 0 432 40' preserveAspectRatio='none'>
            <Stroke animatedProps={rings} fill='none' stroke={color.accent} strokeWidth={0.85} />
          </Svg>
        </View>
      </Animated.View>
      <Animated.View style={stl(styles.shower, shower)}>
        <Animated.View style={stl(styles.sheet, near)} renderToHardwareTextureAndroid>
          <Svg
            width='100%'
            height='100%'
            viewBox={`0 0 640 ${TILE * 4}`}
            preserveAspectRatio='none'
          >
            <Path d={SHEETS.near} stroke={color.mist} strokeWidth={0.85} />
          </Svg>
        </Animated.View>
      </Animated.View>
    </View>
  )
}

function Splash({ clock, index, x }: SplashProps) {
  const splash = useSplash(clock, index)
  return (
    <View style={stl(styles.splash, { left: x })}>
      <Svg width={48} height={34} viewBox='-24 0 48 34'>
        <Stroke
          animatedProps={splash}
          stroke={color.mist}
          strokeWidth={1.15}
          strokeLinecap='round'
        />
      </Svg>
    </View>
  )
}

export const RainEdge = memo(function RainEdge(props: Pick<Props, 'clock' | 'target'>) {
  const { bank, onLayout } = useBank(props.target)
  const gutters = useGutters(props)
  const splash = useFrame(props.clock, 50)
  return (
    <View style={styles.track}>
      <Animated.View style={stl(styles.edge, bank)} onLayout={onLayout}>
        <Splash clock={splash} index={0} x='8%' />
        <Splash clock={splash} index={1} x='37%' />
        <Splash clock={splash} index={2} x='71%' />
        <Splash clock={splash} index={3} x='96%' />
      </Animated.View>
      {(['west', 'east'] as const).map(side => (
        <Animated.View key={side} style={stl(styles.gutter, styles[side], gutters.area)}>
          <Animated.View style={stl(styles.sideSheet, gutters[side])}>
            <Svg width={12} height='100%'>
              <Path d={SHEETS[side]} stroke={color.mist} strokeWidth={0.8} opacity={0.2} />
            </Svg>
          </Animated.View>
        </Animated.View>
      ))}
    </View>
  )
})

export const RainCorners = observer(function RainCorners({ clock }: Pick<Props, 'clock'>) {
  const { grid } = gridStyles()
  const { discover } = menuStyles()
  const splash = useFrame(clock, 50)
  return (
    <View style={styles.edge}>
      {[0, 1, 2, 3, 4].map(row => (
        <View key={row} style={{ top: grid.paddingTop + row * (grid.gap + discover.minHeight) }}>
          <Splash clock={splash} index={row + 4} x={row % 2 ? '100%' : '0%'} />
        </View>
      ))}
    </View>
  )
})

export default memo(Rain)
