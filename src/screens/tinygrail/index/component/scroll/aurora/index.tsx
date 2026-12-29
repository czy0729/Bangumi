/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:55:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:55:00
 *
 * 极夜流光：双层光幕、雪峰与山谷浮雪
 */
import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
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
import { memoStyles as menuStyles } from '../../menu-item/styles'
import { DISCOVER } from '../../menus/ds'
import { memoStyles as gridStyles } from '../../menus/styles'
import { useAurora, useCorner, useCurtain, useGutters, usePowder } from './hooks'
import { FAR, NEAR, POWDER_LAYERS, STARS, TILE } from './utils'
import { styles } from './styles'

import type { CornerProps, CurtainProps, PowderProps, Props } from './types'

function Curtain({ sky, far }: CurtainProps) {
  const layer = useCurtain({ sky, far })
  const { body, rays, silk, hem } = far ? FAR : NEAR
  const light = far ? '#a19aff' : '#6effc3'
  const fill = far ? 'url(#polarViolet)' : 'url(#polarMint)'
  return (
    <Animated.View style={stl(styles.curtain, layer)} renderToHardwareTextureAndroid>
      <Svg width='100%' height='100%' viewBox='-30 -28 492 288' preserveAspectRatio='none'>
        <Defs>
          {far ? (
            <LinearGradient id='polarViolet' x1='0' y1='0' x2='0' y2='100%'>
              <Stop offset='0' stopColor='#615edd' stopOpacity={0} />
              <Stop offset='0.46' stopColor='#7255db' stopOpacity={0.08} />
              <Stop offset='1' stopColor='#a9c7ff' stopOpacity={0.68} />
            </LinearGradient>
          ) : (
            <LinearGradient id='polarMint' x1='0' y1='0' x2='0' y2='100%'>
              <Stop offset='0' stopColor='#6461d4' stopOpacity={0} />
              <Stop offset='0.35' stopColor='#4799dd' stopOpacity={0.04} />
              <Stop offset='0.63' stopColor='#14dfc4' stopOpacity={0.36} />
              <Stop offset='1' stopColor='#92ffc0' stopOpacity={0.8} />
            </LinearGradient>
          )}
        </Defs>
        <Path d={body} fill={fill} />
        <G fill='none' stroke={light} strokeLinejoin='round'>
          <Path d={rays} stroke={fill} strokeWidth={3.2} opacity={0.34} />
          <Path d={silk} stroke={fill} strokeWidth={1.3} opacity={0.62} />
          <Path d={hem} strokeWidth={18} opacity={0.05} />
          <Path d={hem} strokeWidth={7} opacity={0.09} />
          <Path d={hem} strokeWidth={1.6} opacity={0.38} />
        </G>
      </Svg>
    </Animated.View>
  )
}

function Powder(props: PowderProps) {
  const motion = usePowder(props)
  return (
    <Animated.View style={stl(styles.powder, motion)}>
      <Svg width='100%' height={TILE} viewBox='-43 0 518 128' preserveAspectRatio='none'>
        <Path d={props.layer.path} stroke='#c6faff' strokeWidth={1.15} strokeLinecap='round' />
      </Svg>
    </Animated.View>
  )
}

function Aurora(props: Props) {
  const { sky, glow, seconds, start } = useAurora(props)
  return (
    <View style={StyleSheet.absoluteFill}>
      <Svg
        style={StyleSheet.absoluteFill}
        width='100%'
        height='100%'
        viewBox='0 0 432 400'
        preserveAspectRatio='none'
      >
        <Defs>
          <LinearGradient id='polarSky' x1='0' y1='0' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#04091d' />
            <Stop offset='0.38' stopColor='#0a2543' />
            <Stop offset='0.71' stopColor='#387887' />
            <Stop offset='1' stopColor='#182743' />
          </LinearGradient>
        </Defs>
        <Rect width={432} height={400} fill='url(#polarSky)' />
        <Path d={STARS} stroke='#ccf3ff' strokeWidth={1.2} strokeLinecap='round' opacity={0.62} />
        <Path
          d='M59 71l1 5 5 1-5 1-1 5-1-5-5-1 5-1Z M309 46l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z'
          fill='#e4faff'
          opacity={0.85}
        />
      </Svg>
      <Curtain sky={sky} far />
      <Curtain sky={sky} far={false} />
      <Svg
        style={StyleSheet.absoluteFill}
        width='100%'
        height='100%'
        viewBox='0 0 432 400'
        preserveAspectRatio='none'
      >
        <Defs>
          <RadialGradient id='polarShade'>
            <Stop offset='0' stopColor='#061126' stopOpacity={0.94} />
            <Stop offset='0.53' stopColor='#061126' stopOpacity={0.76} />
            <Stop offset='1' stopColor='#061126' stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id='polarSlope' x1='0' y1='0' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#254059' />
            <Stop offset='0.57' stopColor='#102039' />
            <Stop offset='1' stopColor='#080e16' />
          </LinearGradient>
        </Defs>
        <Path
          fill='#34526e'
          d='M0 258L50 218 63 226 87 207 100 221 107 219 136 245 155 235 178 251 207 228 238 252 250 249 283 222 297 230 320 209 338 220 369 203 404 236 432 224V400H0Z'
        />
        <Path
          fill='#88c6d1'
          opacity={0.68}
          d='M61 230L87 207 81 224 79 219 66 234 70 224Z M107 219L136 245 120 235 122 241Z M280 225L320 209 297 230 303 221 290 230Z M320 209L338 220 345 216 333 229Z'
        />
        <Path
          fill='#142d4b'
          d='M0 219L19 203 27 204 59 168 69 181 76 178 98 210 106 207 136 251 156 256 180 276 220 286 251 272 287 262 319 231 334 229 368 189 378 196 392 174 405 192 415 190 432 207V400H0Z'
        />
        <Path
          fill='#45668a'
          d='M0 219L19 203 27 204 59 168 45 218 37 222 14 265 0 272Z M98 210L106 207 100 234 81 246Z M319 231L334 229 368 189 344 245 324 248 290 270Z M378 196L392 174 384 216 369 241 350 256Z'
        />
        <G fill='#95d9df'>
          <Path d='M0 219L19 203 27 204 59 168 54 188 49 186 43 203 42 194 33 210 24 210 11 221 14 215Z M59 168L69 181 76 178 98 210 78 190 81 202 72 192 68 195Z M106 207L116 222 106 216 101 225Z' />
          <Path d='M325 239L368 189 358 212 354 207 345 229 343 222Z M368 189L378 196 392 174 388 199 385 193 373 217 376 201Z M392 174L405 192 415 190 432 207 412 197 408 204 398 188 399 196Z' />
        </G>
        <Path
          fill='#081c36'
          d='M0 244L23 234 33 234 60 203 56 240 68 231 77 217 82 241 108 230 141 264 191 285 238 291 291 273 328 256 350 236 343 253 364 242 380 215 377 231 400 202 430 233 432 232V400H0Z'
        />
        <Path
          fill='url(#polarSlope)'
          d='M0 266Q58 259 147 305Q219 334 312 289Q383 259 432 247V400H0Z'
        />
        <Path
          fill='#527494'
          opacity={0.65}
          d='M0 266Q55 259 147 305L57 277 65 283 32 275Z M263 312Q353 266 432 247L405 259 426 256 365 274 388 272Z M0 326Q102 310 208 354Q100 322 0 330Z'
        />
        <Ellipse cx={216} cy={254} rx={201} ry={170} fill='url(#polarShade)' />
      </Svg>
      {!props.still && (
        <Animated.View style={stl(styles.glow, glow)} renderToHardwareTextureAndroid>
          <Svg width='100%' height='100%' viewBox='-134 0 268 344' preserveAspectRatio='none'>
            <Defs>
              <RadialGradient id='polarLight'>
                <Stop offset='0' stopColor='#b0ffe4' />
                <Stop offset='0.47' stopColor='#50ffd7' stopOpacity={0.44} />
                <Stop offset='1' stopColor='#42f5ec' stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Ellipse cy={121} rx={130} ry={118} fill='url(#polarLight)' opacity={0.36} />
            <Ellipse cy={244} rx={121} ry={99} fill='url(#polarLight)' opacity={0.15} />
          </Svg>
        </Animated.View>
      )}
      {POWDER_LAYERS.map(layer => (
        <Powder
          key={layer.id}
          seconds={seconds}
          start={start}
          wind={props.wind}
          still={props.still}
          layer={layer}
        />
      ))}
    </View>
  )
}

export const SnowGutters = memo(function SnowGutters(props: Pick<Props, 'clock' | 'target'>) {
  const gutters = useGutters(props)
  return (
    <View style={styles.track}>
      {(['left', 'right'] as const).map(side => (
        <Animated.View key={side} style={stl(styles.side, styles[side], gutters.area)}>
          <Animated.View style={stl(styles.sheet, gutters[side])} renderToHardwareTextureAndroid>
            <Svg width={18} height='100%'>
              <Path
                d={gutters.sheets[side].path}
                stroke='#c6eaff'
                strokeWidth={1.2}
                strokeLinecap='round'
                opacity={0.19}
              />
            </Svg>
          </Animated.View>
        </Animated.View>
      ))}
    </View>
  )
})

function Corner(props: CornerProps) {
  const drift = useCorner(props)
  return (
    <Animated.View style={stl(styles.corner, drift)}>
      <Svg width={12} height={8}>
        <Ellipse cx={6} cy={4} rx={2.1} ry={1.2} fill='#d4f4ff' />
      </Svg>
    </Animated.View>
  )
}

export const SnowCorners = observer(function SnowCorners(props: Pick<Props, 'clock' | 'wind'>) {
  const { grid } = gridStyles()
  const { discover } = menuStyles()
  return (
    <>
      {Array.from({ length: Math.ceil(DISCOVER.length / 2) }, (_, row) => (
        <View
          key={row}
          style={{ top: grid.paddingTop + row * (grid.gap + discover.minHeight) - 5 }}
        >
          <Corner {...props} row={row} />
        </View>
      ))}
    </>
  )
})

export default memo(Aurora)
