/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:30:00
 *
 * 夏夜流萤：月下河堤、狗尾草与远岸串天猴
 */
import { memo } from 'react'
import { View } from 'react-native'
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
import { useFrame } from '../hooks'
import Rocket from './fireworks'
import { useCloud, useFirefly, useGrass, useLandscape, useStar } from './hooks'
import { CLOUDS } from './landscape'
import { FIREFLIES, REEDS, SHADOW } from './utils'
import { SUMMER as color, styles } from './styles'

import type { CloudProps, FlyProps, GrassProps, Props, StarProps, StarsProps } from './types'

const Drift = Animated.createAnimatedComponent(Path)
const Dot = Animated.createAnimatedComponent(Circle)
const CLOUD_SLOTS = [0, 1, 2, 3] as const

function Star({ clock, star }: StarProps) {
  const twinkle = useStar({ clock, star })
  return <Dot animatedProps={twinkle} cx={star.x} cy={star.y} r={star.r} fill='#dbe8ff' />
}

function Stars({ clock, stars }: StarsProps) {
  return (
    <Svg
      style={styles.sky}
      width='100%'
      height='100%'
      viewBox='0 0 432 400'
      preserveAspectRatio='none'
      pointerEvents='none'
    >
      {stars.map((star, index) => (
        <Star key={index} clock={clock} star={star} />
      ))}
    </Svg>
  )
}

function Cloud({ seconds, sky, near, index, moon, slow }: CloudProps) {
  const { motion, glow } = useCloud({ seconds, sky, near, index, moon, slow })
  const shape = near ? CLOUDS.near : index % 2 ? CLOUDS.farA : CLOUDS.farB
  return (
    <Animated.View style={stl(styles.cloud, motion)} renderToHardwareTextureAndroid>
      <Svg width={200} height={80} viewBox='-10 -60 200 80'>
        {near ? (
          <>
            <Path d={shape} fill={color.cobalt} opacity={0.46} />
            <Drift d={shape} fill='#cfe2ff' animatedProps={glow} />
          </>
        ) : (
          <>
            <Path d={shape} fill={color.cloud} opacity={0.28} />
            <Path d={shape} fill={color.dusk} opacity={0.55} transform='translate(0 3)' />
            <Drift d={shape} fill='#dbe9ff' animatedProps={glow} />
          </>
        )}
      </Svg>
    </Animated.View>
  )
}

function River(props: Pick<Props, 'clock' | 'still'>) {
  const { time, seconds, slow, sky, onLayout, moon, moonStyle, flow, silver, lights, windows } =
    useLandscape(props)
  return (
    <View style={styles.sky} onLayout={onLayout}>
      <Svg
        style={styles.sky}
        width='100%'
        height='100%'
        viewBox='0 0 432 400'
        preserveAspectRatio='none'
      >
        <Defs>
          <LinearGradient id='summerSky' x1='0' y1='0' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#060f2e' />
            <Stop offset='0.48' stopColor={color.cobalt} />
            <Stop offset='0.85' stopColor='#265499' />
            <Stop offset='1' stopColor={color.horizon} />
          </LinearGradient>
        </Defs>
        <Rect width={432} height={244} fill='url(#summerSky)' />
      </Svg>
      <Stars clock={slow} stars={sky.stars} />
      <Animated.View style={stl(styles.moon, moonStyle)} renderToHardwareTextureAndroid>
        <Svg width={116} height={116} viewBox='-58 -58 116 116'>
          <Defs>
            <RadialGradient id='summerMoonGlow'>
              <Stop offset='0' stopColor='#fff9dc' stopOpacity={0.78} />
              <Stop offset='0.18' stopColor='#e5f2ff' stopOpacity={0.42} />
              <Stop offset='0.46' stopColor='#a8cbff' stopOpacity={0.16} />
              <Stop offset='1' stopColor='#83baff' stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id='summerMoon' cx='36%' cy='32%' r='72%'>
              <Stop offset='0' stopColor='#fffef0' />
              <Stop offset='0.74' stopColor='#ffefd2' />
              <Stop offset='1' stopColor='#ccdffc' />
            </RadialGradient>
          </Defs>
          <Circle r={58} fill='url(#summerMoonGlow)' />
          <Circle r={10} fill='url(#summerMoon)' />
        </Svg>
      </Animated.View>
      {CLOUD_SLOTS.map(index => (
        <Cloud
          key={`far-${index}`}
          seconds={seconds}
          slow={slow}
          sky={sky}
          moon={moon}
          near={false}
          index={index}
        />
      ))}
      <Svg
        style={styles.sky}
        width='100%'
        height='100%'
        viewBox='0 0 432 400'
        preserveAspectRatio='none'
      >
        <Defs>
          <LinearGradient id='summerRiver' x1='0' y1='0' x2='0' y2='100%'>
            <Stop offset='0' stopColor={color.horizon} />
            <Stop offset='0.26' stopColor={color.water} />
            <Stop offset='1' stopColor={color.bank} />
          </LinearGradient>
        </Defs>
        <Path
          fill={color.dusk}
          d='M0 210L26 201L48 208L75 206L125 225L162 219L240 229L288 216L315 219L340 208L361 212L401 194L432 201V245H0Z'
        />
        <Path
          fill={color.bank}
          d='M0 217L18 215L30 224L43 223L50 229H63V223L74 218L84 224V230H91V221H99V230L173 236L219 230L287 234L308 226H323V219L337 215L349 221V227H358V223H373L386 214L402 219L432 208V246H0Z'
        />
        <Drift
          animatedProps={windows}
          fill='none'
          stroke={color.light}
          strokeWidth={1.6}
          opacity={0.76}
        />
        <Rect y={240} width={432} height={160} fill='url(#summerRiver)' />
      </Svg>
      <Svg
        style={styles.sky}
        width='100%'
        height='100%'
        viewBox='0 0 432 400'
        preserveAspectRatio='none'
      >
        <G fill='none' strokeLinecap='round'>
          <Drift animatedProps={flow} stroke={color.cloud} opacity={0.32} />
          <Drift animatedProps={silver} stroke='#e3f1ff' strokeWidth={1.2} />
          <Drift
            animatedProps={lights}
            stroke={color.light}
            d='M66 245h11m-7 4h6m-7 5h4m-10 5h13m-5 6h3M326 245h14m-11 4h6m-8 4h6m-11 6h10m-4 6h9M388 246h4m-6 7h8'
          />
        </G>
      </Svg>
      <Svg
        style={styles.sky}
        width='100%'
        height='100%'
        viewBox='0 0 432 400'
        preserveAspectRatio='none'
      >
        <Rocket time={time} still={props.still} />
      </Svg>
      {CLOUD_SLOTS.map(index => (
        <Cloud
          key={`near-${index}`}
          seconds={seconds}
          slow={slow}
          sky={sky}
          moon={moon}
          near
          index={index}
        />
      ))}
      <Svg
        style={styles.sky}
        width='100%'
        height='100%'
        viewBox='0 0 432 400'
        preserveAspectRatio='none'
        pointerEvents='none'
      >
        <Defs>
          <RadialGradient id='summerShade'>
            <Stop offset='0' stopColor='#061532' stopOpacity={0.84} />
            <Stop offset='0.62' stopColor='#061532' stopOpacity={0.52} />
            <Stop offset='1' stopColor='#061532' stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={216} cy={291} rx={214} ry={142} fill='url(#summerShade)' />
      </Svg>
    </View>
  )
}

function Grass(props: GrassProps) {
  const sway = useGrass(props)
  const gradient = `summerGrass-${props.side}`
  return (
    <Animated.View
      style={stl(styles.tuft, styles[props.side], sway)}
      renderToHardwareTextureAndroid
    >
      <Svg width={72} height={44} viewBox='0 0 72 44'>
        <Defs>
          <LinearGradient id={gradient} x1='0' y1='0' x2='0' y2='44' gradientUnits='userSpaceOnUse'>
            <Stop offset='0%' stopColor={color.leaf} />
            <Stop offset='100%' stopColor={color.grass} />
          </LinearGradient>
        </Defs>
        <G transform={props.side === 'right' ? 'translate(72 0) scale(-1 1)' : undefined}>
          <Path
            fill={`url(#${gradient})`}
            d='M7 44Q9 32 1 22Q13 30 12 44Q16 30 33 24Q17 34 16 44Z M30 44Q30 23 16 16Q30 19 34 40Q41 23 63 21Q43 29 39 44Z'
          />
          <Path
            fill='none'
            stroke={color.leaf}
            d='M11 44Q12 13 35 7M34 44Q38 18 53 15M51 44Q50 32 60 30'
          />
          <Path
            fill='none'
            stroke={color.pollen}
            opacity={0.77}
            strokeLinecap='round'
            strokeWidth={3}
            strokeDasharray='0.4 1.6'
            d='M29 9Q37 4 44 6M49 17Q56 13 63 14M57 31Q62 28 68 30'
          />
        </G>
      </Svg>
    </Animated.View>
  )
}

function Firefly(props: FlyProps) {
  const light = useFirefly(props)
  return (
    <Animated.View
      style={stl(styles.fly, { left: `${props.fly.x}%` }, light)}
      renderToHardwareTextureAndroid
    >
      <View style={styles.flyGlow} />
      <View style={styles.flyHalo} />
      <View style={styles.flyAura} />
      <View style={styles.flyCore} />
    </Animated.View>
  )
}

function Summer({ clock, still, wind }: Props) {
  const frame = useFrame(clock, 33)
  const fireflyFrame = useFrame(clock, 50)
  return (
    <View style={styles.sky}>
      <River clock={clock} still={still} />
      <View style={styles.meadow}>
        <Grass clock={frame} wind={wind} side='left' />
        <Grass clock={frame} wind={wind} side='right' />
        <View style={styles.grass}>
          <Svg width='100%' height={68} viewBox='0 0 432 68' preserveAspectRatio='none'>
            <Defs>
              <LinearGradient
                id='summerReeds'
                x1='0'
                y1='0'
                x2='0'
                y2='68'
                gradientUnits='userSpaceOnUse'
              >
                <Stop offset='0%' stopColor={color.leaf} />
                <Stop offset='45%' stopColor={color.grass} />
                <Stop offset='100%' stopColor={color.bank} />
              </LinearGradient>
              <LinearGradient
                id='summerGround'
                x1='0'
                y1='0'
                x2='0'
                y2='68'
                gradientUnits='userSpaceOnUse'
              >
                <Stop offset='0%' stopColor={color.bank} stopOpacity={0} />
                <Stop offset='55%' stopColor={color.bank} stopOpacity={0.75} />
                <Stop offset='100%' stopColor={color.deep} />
              </LinearGradient>
            </Defs>
            <Path d={REEDS} transform='translate(0 -6)' fill='url(#summerReeds)' />
            <Path d={SHADOW} transform='translate(0 -3)' fill='url(#summerReeds)' />
            <Rect width={432} height={68} fill='url(#summerGround)' />
          </Svg>
        </View>
        {FIREFLIES.map(fly => (
          <Firefly key={fly.x} clock={fireflyFrame} wind={wind} fly={fly} />
        ))}
      </View>
    </View>
  )
}

export function SummerPreview() {
  return (
    <Svg width='100%' height='100%' viewBox='0 0 120 60' preserveAspectRatio='xMidYMid slice'>
      <Rect width={120} height={60} fill={color.night} />
      <Rect y={31} width={120} height={29} fill={color.river} />
      <Rect y={45} width={120} height={15} fill={color.shore} />
      <Path d='M0 50Q30 44 120 47V60H0Z' fill={color.meadowShade} />
      <Circle cx={92} cy={15} r={9} fill={color.moon} opacity={0.2} />
      <Circle cx={92} cy={15} r={5} fill={color.moon} />
      <Path
        d='M12 34h20M36 40h22M72 37h17M84 47h18M18 51h15'
        stroke={color.silver}
        strokeWidth={1.2}
        opacity={0.45}
      />
      {[
        [20, 37],
        [37, 29],
        [57, 45],
        [79, 34],
        [103, 43],
        [48, 51],
        [96, 52]
      ].map(([x, y]) => (
        <Circle key={`${x}-${y}`} cx={x} cy={y} r={1.5} fill={color.glow} />
      ))}
      <Path d='M0 60V40Q8 44 6 60Z M120 60V42Q112 46 114 60Z' fill={color.weed} />
    </Svg>
  )
}

export default memo(Summer)
