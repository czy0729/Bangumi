/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 春水花筏：岸樱与浮花
 */
import { memo, useMemo } from 'react'
import { StyleSheet } from 'react-native'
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
import { useHanaikada, useRaft } from './hooks'
import { landscape } from './utils'
import { styles } from './styles'

import type { Props } from '../backdrop/types'

const WIDE = { width: '100%', height: '100%', preserveAspectRatio: 'none' } as const
const Drift = Animated.createAnimatedComponent(Path)

function Raft({
  frame,
  layer,
  raft
}: Pick<ReturnType<typeof useHanaikada>, 'frame'> & {
  layer: number
  raft: ReturnType<typeof landscape>['rafts'][number]
}) {
  const motion = useRaft(frame, layer)
  return (
    <Animated.View style={stl(styles.water, motion)} renderToHardwareTextureAndroid>
      <Svg {...WIDE} viewBox='-12 210 456 210'>
        {raft.faces.map(({ d, fill }) => (
          <Path
            key={fill}
            d={d}
            fill={fill}
            stroke='#9d5165'
            strokeOpacity={0.18}
            strokeWidth={0.6}
          />
        ))}
        <Path d={raft.folds} fill='#e58099' opacity={0.24} />
      </Svg>
    </Animated.View>
  )
}

function Hanaikada({ clock }: Pick<Props, 'clock'>) {
  const { frame, faces, folds, ripples } = useHanaikada(clock)
  const { crown, rafts, grass } = useMemo(landscape, [])
  return (
    <>
      <Svg {...WIDE} viewBox='0 0 432 420'>
        <Defs>
          <LinearGradient id='hanaSky' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#abe0eb' />
            <Stop offset='.34' stopColor='#e1f5f6' />
            <Stop offset='.51' stopColor='#fff8f6' />
            <Stop offset='.52' stopColor='#d8eed6' />
            <Stop offset='.62' stopColor='#94c7ad' />
            <Stop offset='.76' stopColor='#508c7f' />
            <Stop offset='.95' stopColor='#284f50' />
            <Stop offset='1' stopColor='#e3e8ee' />
          </LinearGradient>
          <RadialGradient id='hanaLight'>
            <Stop offset='0' stopColor='#fff' />
            <Stop offset='1' stopColor='#fff' stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={432} height={420} fill='url(#hanaSky)' />
        <G fill='url(#hanaLight)'>
          <Ellipse cx={40} cy={104} rx={150} ry={32} />
          <Ellipse cx={59} cy={91} rx={63} ry={20} />
          <Ellipse cx={364} cy={163} rx={98} ry={15} />
          <Ellipse cx={154} cy={221} rx={182} ry={48} />
        </G>
        <Path
          d='M0 191Q26 194 48 204T121 213L223 216H0ZM432 197Q393 194 350 208L274 216H432Z'
          fill='#c6e4df'
        />
        <Path d='M0 196Q22 186 41 202Q61 198 80 211L0 208Z' fill='#fae1e6' />
        <Path
          d='M0 224L136 222L62 225ZM54 233L209 230L133 234ZM0 249L83 247L29 251ZM15 263L49 261L28 264ZM253 226L334 223L311 226ZM290 243L363 244L340 246Z'
          fill='#fff'
          opacity={0.84}
        />
        <Path
          d='M432 -9C353 21 290 -3 219 12S87 40 50 87Q77 55 142 39L122 64L151 37Q223 18 281 24L308 32L285 22Q356 29 400 16L415 58Q413 23 432 16Z'
          fill='#825f64'
        />
        <Path
          d='M15 114Q60 88 75 59L107 42L61 45L98 41L149 32M70 72L96 70M114 47L136 69M248 19L279 42L288 56M301 22Q341 19 362 50M432 13L419 64L396 88M417 68L420 111'
          stroke='#976d70'
          strokeWidth={1.7}
          fill='none'
        />
        <Path
          d='M21 106L43 83L35 76M72 65L57 52M96 47L105 24M128 57L119 66M163 29L181 8M253 24L259 39M342 35L372 38M403 81L402 61M421 96L408 106'
          stroke='#ab7779'
          fill='none'
        />
        {crown.faces.map(({ d, fill }) => (
          <Path key={fill} d={d} fill={fill} />
        ))}
        <Path d={crown.veins} fill='#fff' opacity={0.48} />
        <Path d={crown.hearts} stroke='#df8299' strokeLinecap='round' strokeWidth={2.5} />
      </Svg>
      {rafts.map((raft, layer) => (
        <Raft key={layer} frame={frame} layer={layer} raft={raft} />
      ))}
      <Svg {...WIDE} style={StyleSheet.absoluteFill} viewBox='0 0 432 420'>
        <Defs>
          <LinearGradient id='bankMoss' x1='0%' y1='0%' x2='25%' y2='100%'>
            <Stop offset='0' stopColor='#d7df80' />
            <Stop offset='.48' stopColor='#8daa57' />
            <Stop offset='1' stopColor='#47694f' />
          </LinearGradient>
          <RadialGradient id='hanaMist'>
            <Stop offset='0' stopColor='#fffcfa' stopOpacity={0.9} />
            <Stop offset='.52' stopColor='#fffbf9' stopOpacity={0.62} />
            <Stop offset='1' stopColor='#fff9f9' stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id='hanaBase' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#e3e8ee' stopOpacity={0} />
            <Stop offset='1' stopColor='#e3e8ee' />
          </LinearGradient>
        </Defs>
        <Path
          d='M302 232Q325 255 372 252L352 256L409 262L394 266L432 264V234Z'
          fill='#285b4c'
          opacity={0.32}
        />
        <Path
          d='M301 230Q308 242 322 242L328 246L346 245Q356 252 372 249L398 255L417 253L432 258V215Z'
          fill='#394f42'
        />
        <Path
          d='M302 231Q313 217 338 210T376 198Q398 196 432 187V249Q417 244 397 247L381 242Q364 246 343 238L326 239Z'
          fill='url(#bankMoss)'
        />
        <Path
          d='M432 193Q399 215 366 214L383 209L344 214L367 204L355 203L389 198ZM318 228Q339 223 355 225L343 231Q367 223 395 217L385 224L410 222Q365 241 334 235Z'
          fill='#e0e886'
          opacity={0.67}
        />
        {grass.map(({ d, fill }) => (
          <Path key={fill} d={d} fill={fill} />
        ))}
        <Path
          d='M116 233l1 4 5 1 -5 1 -1 5 -1 -5 -5 -1 5 -1ZM42 273l1 6 5 1 -5 1 -1 6 -1 -6 -5 -1 5 -1ZM86 337l1 4 3 1 -3 1 -1 4 -1 -4 -3 -1 3 -1Z'
          fill='#fff'
        />
        <Path
          d='M88 249h14m8 -2h4M42 267h22m7 1h5M73 305h10m-22 1h6M106 333h8M39 366h28m-10 3h3M16 383h14M355 254h11'
          stroke='#fff'
          strokeLinecap='round'
          strokeWidth={1.6}
          opacity={0.8}
        />
        <G fill='url(#hanaMist)'>
          <Ellipse cx={111} cy={303} rx={119} ry={65} />
          <Ellipse cx={321} cy={303} rx={119} ry={65} />
          <Ellipse cx={216} cy={362} rx={114} ry={38} />
        </G>
        <Rect y={378} width={432} height={42} fill='url(#hanaBase)' />
      </Svg>
      <Svg {...WIDE} style={StyleSheet.absoluteFill} viewBox='0 0 432 420'>
        <Drift animatedProps={ripples} fill='#fff' opacity={0.88} />
        <Drift animatedProps={faces} fill='#f29ab6' />
        <Drift animatedProps={folds} fill='#ffe9ed' />
      </Svg>
    </>
  )
}

export default memo(Hanaikada)
