/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:00:00
 *
 * 小圣杯首页樱花铁道
 */
import { memo } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { stl } from '@utils'
import { useFrame } from '../hooks'
import { StaticDaySky } from '../soft-dust'
import { usePassengers, usePetal, usePetals, useTrain, useWake } from './hooks'
import { SLOTS, TRAIN_WIDTH } from './utils'
import { SAKURA, styles } from './styles'

import type { PetalProps, PlatformProps, Props, TrainProps, WakeProps } from './types'

const AnimatedPath = Animated.createAnimatedComponent(Path)

const FLOWERS = [
  [10, 43, 1.2],
  [23, 35, 0.8],
  [31, 48, 1],
  [43, 42, 0.65],
  [48, 29, 1.05],
  [61, 33, 0.73],
  [74, 19, 0.82],
  [81, 30, 0.58],
  [112, 39, 0.8],
  [126, 32, 1],
  [135, 44, 0.62],
  [151, 28, 0.66],
  [53, 75, 0.9],
  [67, 72, 0.7],
  [79, 83, 1.08],
  [93, 80, 0.63],
  [65, 96, 0.78],
  [49, 105, 0.6],
  [18, 110, 1.15],
  [29, 121, 0.74],
  [12, 134, 0.82],
  [39, 135, 0.53]
] satisfies [number, number, number][]
const BLOSSOM = 'M0 0C-5 -4 -4 -9 -1.5 -10L0 -8L1.5 -10C4 -9 5 -4 0 0Z'
const CROWN =
  'M-10 88Q-5 66 11 69Q7 53 27 51Q31 32 45 40Q54 15 71 26Q92 6 101 24Q124 15 123 40Q142 39 139 61Q152 63 153 82Q132 101 98 91Q84 103 66 92Q45 106 32 95Q5 105 -10 88Z'

function Branch() {
  return (
    <Svg width='100%' height='100%' viewBox='0 0 180 164' preserveAspectRatio='xMinYMin meet'>
      <Path
        d={CROWN}
        fill={SAKURA.blush}
        opacity={0.38}
        transform='translate(-43 -48) scale(1.3 1)'
      />
      <G fill={SAKURA.bark} opacity={0.62}>
        <Path d='M-6 82Q23 55 46 53L89 48L122 33L156 27L121 36L92 51L48 58Q15 68 -6 99Z' />
        <Path d='M10 76L25 104L13 138L21 103L6 80ZM34 61L47 35L73 20L49 38L40 60Z' />
        <Path d='M41 56L64 71L98 80L62 74L37 59ZM81 49L58 33L26 33L57 31L87 48Z' />
      </G>
      <Path
        d='M43 56L30 46L8 43M66 72L63 95L49 105M24 104L38 135M109 41L136 44M74 52L81 30'
        fill='none'
        stroke={SAKURA.bark}
        opacity={0.55}
      />
      {FLOWERS.map(([x, y, scale], i) => (
        <G key={x} transform={`translate(${x} ${y}) rotate(${i * 49}) scale(${scale})`}>
          <G fill={i % 3 ? SAKURA.pearl : SAKURA.blush} stroke={SAKURA.petal} strokeWidth={0.55}>
            {[0, 72, 144, 216, 288].map(angle => (
              <Path key={angle} d={BLOSSOM} rotation={angle} />
            ))}
          </G>
          <Circle r={3.6} fill={SAKURA.petal} opacity={0.55} />
          <Circle r={1.4} fill={SAKURA.bud} />
        </G>
      ))}
      <Path
        d='M92 53q5 -9 10 -5q-1 6 -10 5M33 98q-1 -9 4 -9q4 5 -4 9M145 31q5 -9 12 -6q-2 5 -12 6M60 89q-10 -1 -9 -6q6 -2 9 6'
        fill={SAKURA.bud}
        opacity={0.72}
      />
    </Svg>
  )
}

const Blossoms = memo(Branch)

function Wake(props: WakeProps) {
  const motion = useWake(props)
  return (
    <Animated.View style={stl(styles.petal, motion)}>
      <PetalShape />
    </Animated.View>
  )
}

function Grove() {
  return (
    <Svg width='100%' height='100%' viewBox='0 0 92 64'>
      <Path d='M0 24Q19 12 41 20Q54 8 68 23Q87 20 90 40L81 47H0Z' fill={SAKURA.blush} />
      <Path
        d='M0 30Q20 15 42 23Q58 10 67 29Q83 23 88 37Q73 31 66 40Q50 28 33 39H0Z'
        fill={SAKURA.pearl}
      />
      <Path d='M6 59L23 27L13 10L27 24L43 6L30 27L52 20L27 34L18 59Z' fill={SAKURA.bark} />
      <Path d={CROWN} transform='translate(-16 -9) scale(.53 .49)' fill={SAKURA.petal} />
      <Path d={CROWN} transform='translate(-18 -5) scale(.55 .36)' fill={SAKURA.blush} />
      <Path d={CROWN} transform='translate(3 -6) scale(.42 .25)' fill={SAKURA.pearl} />
      <Path d='M0 61V36Q9 25 23 38Q37 32 41 46Q51 38 61 53L74 59Z' fill={SAKURA.blush} />
      <Path d='M0 59V47Q15 35 28 47Q39 42 46 55L57 60Z' fill={SAKURA.pearl} />
      <Path
        d='M19 18l3 2m6 1 3 -2m18 6 3 -2m-13 6 2 1m-20 11 4 -1m16 11 3 -2m12 4 3 1'
        stroke={SAKURA.ivory}
        strokeWidth={2}
        strokeLinecap='round'
      />
    </Svg>
  )
}

function Platform(props: PlatformProps) {
  const waiting = usePassengers(props)
  return (
    <View style={styles.platform}>
      <Svg width={140} height={23}>
        <G stroke={SAKURA.steel} strokeWidth={0.8} opacity={0.48}>
          <Path d='M3 12H137M3 15H137M3 11V19M20 11V19M37 11V19M54 11V19M71 11V19M88 11V19M105 11V19M122 11V19M137 11V19' />
        </G>
        <Path d='M0 19H140V23H0Z' fill={SAKURA.rail} />
        <Path d='M0 19H140' stroke={SAKURA.ivory} strokeWidth={1.4} />
        <G opacity={0.76}>
          <Path d='M29 15V19M50 15V19' stroke={SAKURA.steel} strokeWidth={1.5} />
          <Path d='M26 12H53M26 15H53' stroke={SAKURA.bark} strokeWidth={1.6} />
          <AnimatedPath animatedProps={waiting} fill={SAKURA.steel} />
        </G>
      </Svg>
    </View>
  )
}

function Train() {
  return (
    <Svg width={TRAIN_WIDTH} height={28}>
      <Path d='M0 22H156M30 6L24 2L38 2L32 6M21 1H40' stroke={SAKURA.steel} fill='none' />
      {[0, 78].map(x => (
        <G key={x} transform={x ? 'translate(156 0) scale(-1 1)' : undefined}>
          <Path d='M6 23H73V26H6ZM12 6V4H20V6M44 6V3H61V6' fill={SAKURA.rail} />
          <Path d='M8 25H22M56 25H70' stroke={SAKURA.steel} strokeWidth={4} strokeLinecap='round' />
          <Path
            d='M1 21L3 10Q4 6 9 6H75Q77 6 77 9V23H3Q1 23 1 21Z'
            fill={SAKURA.ivory}
            stroke={SAKURA.steel}
          />
          <Path d='M2 18H77V22H2Z' fill={SAKURA.bud} />
          <Path d='M3 17H76' stroke={SAKURA.stripe} />
          <Path
            d='M3 16L4 10Q5 8 9 8H11V16ZM14 9H21V15H14ZM33 9H43V15H33ZM45 9H55V15H45ZM67 9H74V15H67Z'
            fill={SAKURA.steel}
          />
          <Path
            d='M6 15L9 9M36 14L39 10M48 14L51 10M69 14L72 10'
            stroke={SAKURA.rail}
            strokeWidth={1.6}
          />
          {[23, 57].map(door => (
            <G key={door} x={door}>
              <Rect
                y={8}
                width={8}
                height={14}
                rx={1}
                fill={SAKURA.pearl}
                stroke={SAKURA.rail}
                strokeWidth={0.6}
              />
              <Path d='M1 9H7V15H1Z' fill={SAKURA.steel} />
              <Path d='M4 8V22' stroke={SAKURA.rail} strokeWidth={0.6} />
            </G>
          ))}
          <Circle cx={5} cy={20} r={1.4} fill={x ? SAKURA.petal : SAKURA.ivory} />
        </G>
      ))}
    </Svg>
  )
}

export const Railway = memo(function Railway(props: TrainProps) {
  const { motion, headlight } = useTrain(props)
  return (
    <View style={styles.railway} pointerEvents='none' accessible={false}>
      <View style={styles.embankment}>
        <Svg width='100%' height='100%' viewBox='0 0 400 58' preserveAspectRatio='none'>
          <Path
            d='M0 33L78 18L140 34L212 22L272 35L349 18L400 30V46H0Z'
            fill={SAKURA.rail}
            opacity={0.18}
          />
          <Path
            d='M0 23Q64 18 96 34Q120 25 151 40Q193 32 217 40Q244 30 268 35Q304 17 333 28L400 17V46H0Z'
            fill={SAKURA.blush}
            opacity={0.58}
          />
          <G stroke={SAKURA.steel} fill='none' opacity={0.62}>
            <Path d='M78 45V10H97M78 17L85 10M322 45V10H303M322 17L315 10' strokeWidth={1.6} />
            <Path
              d='M0 14L78 10Q200 21 322 10L400 14M0 18H400M91 11V18M200 15V18M309 11V18'
              strokeWidth={0.75}
            />
          </G>
        </Svg>
        <Platform clock={props.clock} departure={props.departure} still={props.still} />
        <Animated.View style={stl(styles.train, motion)} renderToHardwareTextureAndroid>
          <Train />
        </Animated.View>
        <Animated.View style={stl(styles.headlight, headlight)}>
          <Svg width={21} height={12}>
            <Defs>
              <LinearGradient id='sakuraLamp' x1='0%' y1='0%' x2='100%' y2='0%'>
                <Stop offset='0%' stopColor={SAKURA.ivory} stopOpacity={0} />
                <Stop offset='100%' stopColor={SAKURA.stripe} stopOpacity={0.58} />
              </LinearGradient>
            </Defs>
            <Path d='M0 2L15 5V7L0 11Z' fill='url(#sakuraLamp)' />
            <Circle cx={15} cy={6} r={5} fill={SAKURA.stripe} opacity={0.28} />
            <Circle cx={15} cy={6} r={2.1} fill={SAKURA.ivory} />
          </Svg>
        </Animated.View>
        <View style={styles.verge}>
          <Svg width='100%' height='100%' viewBox='0 0 400 37' preserveAspectRatio='none'>
            <Defs>
              <LinearGradient id='sakuraBank' x2='0%' y2='100%'>
                <Stop offset='0%' stopColor={SAKURA.rail} />
                <Stop offset='35%' stopColor={SAKURA.blush} />
                <Stop offset='100%' stopColor={SAKURA.mist} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect width={400} height={37} fill='url(#sakuraBank)' />
            <Path d='M0 1H400M0 4H400' stroke={SAKURA.steel} strokeWidth={1.4} />
            <Path d='M0 3H400' stroke={SAKURA.bark} strokeWidth={2} strokeDasharray='4 5' />
            <Path d='M0 6H400' stroke={SAKURA.ivory} />
            <Path
              d='M0 5Q65 3 116 11L202 13Q307 11 400 4V13H0Z'
              fill={SAKURA.pearl}
              opacity={0.68}
            />
          </Svg>
        </View>
        <View style={styles.grove}>
          <Grove />
        </View>
        <View style={styles.east}>
          <Grove />
        </View>
      </View>
    </View>
  )
})

function Sakura() {
  return (
    <View style={styles.sky}>
      <Svg width='100%' height='100%'>
        <Defs>
          <LinearGradient id='sakuraSky' x2='0%' y2='100%'>
            <Stop offset='0%' stopColor={SAKURA.sky} />
            <Stop offset='62%' stopColor={SAKURA.mist} />
            <Stop offset='100%' stopColor={SAKURA.blush} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width='100%' height='100%' fill='url(#sakuraSky)' />
      </Svg>
      <StaticDaySky />
      <View style={styles.branch}>
        <Blossoms />
      </View>
    </View>
  )
}

function PetalShape() {
  return (
    <Svg width={12} height={8}>
      <Path d='M0 5Q4 -1 11 1L9 3L12 4Q8 9 0 5Z' fill={SAKURA.petal} />
      <Path d='M0 5Q4 -1 11 1L9 3Q5 3 0 5Z' fill={SAKURA.blush} />
    </Svg>
  )
}

function Petal(props: PetalProps) {
  const motion = usePetal(props)
  return (
    <Animated.View style={stl(styles.petal, motion)}>
      <PetalShape />
    </Animated.View>
  )
}

export const Petals = memo(function Petals(props: Props) {
  const frame = useFrame(props.clock, 33)
  const { plan, width, onLayout } = usePetals({ ...props, clock: frame })
  return (
    <View style={styles.track} onLayout={onLayout}>
      {SLOTS.map(index => (
        <Wake
          key={index}
          clock={frame}
          target={props.target}
          departure={props.departure}
          width={width}
          index={index}
        />
      ))}
      {SLOTS.map(index => (
        <Petal
          key={index}
          clock={frame}
          target={props.target}
          plan={plan}
          width={width}
          index={index}
        />
      ))}
    </View>
  )
})

export default memo(Sakura)
