/*
 * @Author: czy0729
 * @Date: 2026-12-30 03:16:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:40:55
 *
 * 放课之后：雨后教室与倒悬的海
 */
import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { stl } from '@utils'
import Desk from './desk'
import { useClassroom, useCurtain } from './hooks'
import { styles } from './styles'

import type { ViewStyle } from 'react-native'
import type { Props } from '../wheat/types'

const WIDE = {
  width: '100%',
  height: '100%',
  viewBox: '0 0 432 344',
  preserveAspectRatio: 'none'
} as const
const Stroke = Animated.createAnimatedComponent(Path)

function region(x: number, y: number, w: number, h: number): ViewStyle {
  return {
    position: 'absolute',
    left: `${(x / 432) * 100}%`,
    top: `${(y / 344) * 100}%`,
    width: `${(w / 432) * 100}%`,
    height: `${(h / 344) * 100}%`
  }
}

function crop(x: number, y: number, w: number, h: number) {
  return {
    width: `${(w / 432) * 100}%` as const,
    height: `${(h / 344) * 100}%` as const,
    viewBox: `${x} ${y} ${w} ${h}`,
    preserveAspectRatio: 'none' as const,
    style: {
      position: 'absolute',
      left: `${(x / 432) * 100}%`,
      top: `${(y / 344) * 100}%`
    } as ViewStyle
  }
}

function Coast() {
  return (
    <>
      <Path
        fill='#f7ffff'
        d='M0 122Q18 99 43 106Q42 90 59 92C60 65 98 64 103 88Q123 80 132 101Q157 99 164 123Q186 119 201 142L253 138Q257 114 279 118Q279 92 305 97L326 87C318 46 379 36 382 77Q418 69 432 97V206H0Z'
      />
      <Path
        fill='#d5f0fb'
        d='M0 129Q37 108 49 118T84 103Q106 90 121 110L108 109Q94 120 135 127L180 144L96 140L0 160ZM252 145Q264 127 298 130Q301 106 336 114Q313 99 343 86Q376 79 382 101Q387 79 432 88V147Z'
      />
      <Defs>
        <LinearGradient id='classBay' x2='0' y2='100%'>
          <Stop offset='0' stopColor='#469cca' />
          <Stop offset='0.38' stopColor='#63cddd' />
          <Stop offset='1' stopColor='#ceeee5' />
        </LinearGradient>
      </Defs>
      <Path
        fill='#b3dcea'
        d='M0 95Q55 119 73 113T118 121L137 120Q153 131 183 135L211 140H238Q253 135 264 136L308 120L321 122Q345 103 373 110L432 84V153H0Z'
      />
      <Rect y={139} width={432} height={75} fill='url(#classBay)' />
      <Path
        fill='#97c8d5'
        d='M0 112L80 121L105 132L144 136L167 144H0ZM239 142L269 137L290 139L333 120L432 94V143Z'
      />
      <Path
        fill='#7fbcbf'
        d='M0 113Q57 114 86 134L129 141L151 150H0ZM432 108L367 114L326 135L307 137L287 146L265 149H432Z'
      />
      <Path
        fill='#dcffff'
        d='M125 151L176 150L154 152ZM147 155L190 154L173 156ZM242 150H281L251 151ZM249 155L297 154L273 156ZM135 162H173L160 164ZM232 166L258 164L268 166Z'
      />
      <Path
        fill='#fffef2'
        d='M152 147L159 137V147ZM160 141L164 147H160ZM151 148H165L162 150H154Z'
      />
      <Path
        fill='#69aeaa'
        d='M0 117Q31 112 46 128L70 126L101 149L136 153L177 177L212 198L240 189L281 163Q299 155 316 155L354 135L396 128L432 104V259H0Z'
      />
      <Path
        fill='#f9f1dc'
        d='M70 142H94V158H70ZM127 155H142V166H127ZM274 161H292V175H274ZM322 146H350V163H322Z'
      />
      <Path
        fill='#628faa'
        d='M67 142L75 136H91L97 142ZM124 156L129 151H139L145 156ZM318 147L326 139H344L353 147Z'
      />
      <Path fill='#d69378' d='M271 162L277 156H289L295 162Z' />
      <Path
        fill='#fff3d8'
        d='M75 166L84 155L96 157L103 167V188H75ZM131 175L142 166L162 167L171 175V193H131ZM294 162L304 151L329 152V181H294Z'
      />
      <Path
        fill='#a1c6d3'
        d='M91 164L115 165V185H91ZM146 173L169 175V191H146ZM294 162L305 152L314 161V178H294Z'
      />
      <Path
        fill='#db8872'
        d='M71 166L83 153L106 155L117 167L93 166L83 156L75 166ZM127 176L138 165H161L173 176H147L138 168L130 176Z'
      />
      <Path fill='#527e9e' d='M290 163L303 150L325 149L335 160L312 162L303 153L293 163Z' />
      <Path stroke='#ffe5bb' strokeWidth={1.4} d='M83 153L106 155M138 165H161M303 150L325 149' />
      <Path
        stroke='#5d91a6'
        strokeWidth={4}
        d='M79 171H86M97 171H102M135 180H142M152 180H163M299 166H306M317 165H326'
      />
      <Path
        fill='#539b98'
        d='M0 145Q37 139 55 156Q71 152 79 174Q96 166 108 183Q122 170 142 189Q166 181 176 197L236 215Q240 191 266 191Q278 168 298 177Q313 161 330 173Q353 147 374 156L432 122V260H0Z'
      />
      <Path
        fill='#91ccac'
        d='M68 178Q86 165 98 181Q87 174 82 180ZM116 187Q125 174 139 188L129 185ZM263 195Q279 169 300 181L284 181L280 188Z'
      />
    </>
  )
}

function AfterSchool(props: Props) {
  const { motion, sea, shoal, glimmer, rain, bell, paper } = useClassroom(props)
  const left = useCurtain(motion, 0)
  const right = useCurtain(motion, 1)
  return (
    <>
      <View style={styles.window}>
        <Svg {...WIDE}>
          <Defs>
            <LinearGradient id='classSky' x2='0' y2='100%'>
              <Stop offset='0' stopColor='#65afda' />
              <Stop offset='0.42' stopColor='#c2edf9' />
              <Stop offset='1' stopColor='#f3faf8' />
            </LinearGradient>
          </Defs>
          <Rect width={432} height={344} fill='url(#classSky)' />
          <Coast />
        </Svg>
        <Animated.View style={[region(0, 0, 432, 156), sea]}>
          <Svg width='100%' height='100%' viewBox='0 0 432 156' preserveAspectRatio='none'>
            <Defs>
              <LinearGradient id='classSea' x2='0' y2='100%'>
                <Stop offset='0' stopColor='#105287' />
                <Stop offset='0.43' stopColor='#108abe' />
                <Stop offset='0.79' stopColor='#5ce5f1' stopOpacity={0.7} />
                <Stop offset='1' stopColor='#ccffff' stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect width={432} height={144} fill='url(#classSea)' />
            <Path
              fill='#9dffff'
              opacity={0.43}
              d='M0 39Q54 13 130 33T254 33Q309 18 365 30T432 23V30Q399 47 355 36T256 40Q196 62 121 37Q67 19 0 46Z'
            />
            <Path
              fill='#e2ffff'
              opacity={0.19}
              d='M92 27L153 141L127 132L84 27ZM103 30L186 151L168 146ZM297 30L232 135L256 122L309 27ZM338 29L316 113L355 29Z'
            />
            <Path
              stroke='#d9ffff'
              fill='none'
              strokeWidth={1.3}
              d='M116 42Q148 37 160 46T204 47M295 25L334 24L364 30M21 33L58 29M124 15L175 19M205 35L251 30M311 41L347 39'
            />
            <G fill='none' stroke='#ceffff' opacity={0.8}>
              <Circle cx={143} cy={73} r={2} />
              <Circle cx={147} cy={66} r={1} />
              <Circle cx={337} cy={95} r={3} />
              <Circle cx={332} cy={86} r={1.5} />
            </G>
          </Svg>
        </Animated.View>
        <Svg {...crop(0, 0, 432, 130)}>
          <Stroke animatedProps={glimmer} stroke='#efffff' strokeWidth={1.7} fill='none' />
          <Stroke animatedProps={shoal} fill='#f4ffff' stroke='#75d5e8' strokeWidth={0.5} />
        </Svg>
        <Svg {...WIDE} style={StyleSheet.absoluteFill}>
          <Path fill='#d9f9ff' opacity={0.32} d='M0 0H116V286H0ZM310 0H432V286H310Z' />
          <Path
            fill='#f6ffff'
            opacity={0.28}
            d='M80 0L0 166V209L101 0ZM105 0L5 220L11 219L113 0ZM402 0L312 193V213L420 0Z'
          />
          <Path stroke='#518ca3' strokeWidth={9} d='M115 0V288M312 0V288M0 249H432' />
          <Path stroke='#a2d5dd' strokeWidth={5} d='M117 0V288M310 0V288M0 247H432' />
          <Path stroke='#f3ffff' strokeWidth={2} d='M120 0V288M307 0V288M0 244H432' />
          <Path stroke='#689eb4' strokeWidth={2} d='M104 0V253M323 0V253' />
          <Path
            fill='#ffffff'
            opacity={0.8}
            d='M86 136q-5 7 0 7q4 0 0 -7M98 178q-3 5 0 5q3 0 0 -5M74 101q-3 4 0 4q3 0 0 -4M336 79q-4 6 0 6q4 0 0 -6M343 153q-4 5 0 5q4 0 0 -5M357 128q-3 4 0 4q3 0 0 -4'
          />
        </Svg>
        <Svg {...crop(84, 70, 28, 162)}>
          <Stroke animatedProps={rain} fill='#ffffff' stroke='#79abc2' strokeWidth={0.6} />
        </Svg>
        <Svg {...crop(0, 129, 432, 215)}>
          <Defs>
            <LinearGradient id='classHaze' x2='0' y2='100%'>
              <Stop offset='0' stopColor='#eaffff' stopOpacity={0} />
              <Stop offset='0.39' stopColor='#f1fbff' stopOpacity={0.88} />
              <Stop offset='0.65' stopColor='#f4fcff' />
              <Stop offset='1' stopColor='#e2f1f4' />
            </LinearGradient>
          </Defs>
          <Rect y={129} width={432} height={215} fill='url(#classHaze)' />
        </Svg>
        <Svg {...crop(0, 0, 432, 280)}>
          <Defs>
            <LinearGradient id='classLinen' x2='100%' y2='26%'>
              <Stop offset='0' stopColor='#c5e1f6' />
              <Stop offset='0.42' stopColor='#f8ffff' />
              <Stop offset='1' stopColor='#ffffff' stopOpacity={0.76} />
            </LinearGradient>
          </Defs>
          <Stroke animatedProps={left.cloth} fill='url(#classLinen)' />
          <Stroke animatedProps={left.folds} fill='#90bde1' opacity={0.35} />
          <Stroke animatedProps={left.trim} fill='none' stroke='#ffffff' strokeWidth={2} />
          <G transform='translate(432 0) scale(-1 1)'>
            <Stroke animatedProps={right.cloth} fill='url(#classLinen)' />
            <Stroke animatedProps={right.folds} fill='#9ac8e7' opacity={0.42} />
            <Stroke animatedProps={right.trim} fill='none' stroke='#ffffff' strokeWidth={2} />
          </G>
        </Svg>
      </View>
      <Animated.View style={stl(styles.bell, bell)}>
        <Svg width={48} height={212}>
          <Path stroke='#537c93' strokeWidth={0.8} d='M24 0V164' />
          <Path
            fill='#d5ffff'
            fillOpacity={0.74}
            stroke='#5c9ab4'
            d='M10 137C6 105 42 105 38 137Q24 142 10 137Z'
          />
          <Ellipse cx={24} cy={137} rx={14} ry={2.7} fill='#80cae6' stroke='#fff' />
          <Path
            d='M13 128Q14 118 22 117M28 117L31 119'
            stroke='#fff'
            strokeWidth={2.4}
            fill='none'
            strokeLinecap='round'
          />
          <Path fill='#ed8877' d='M17 131Q21 125 27 129L32 125L31 132L27 130Q23 134 17 131Z' />
          <Circle cx={24} cy={113} r={2.8} fill='#548aaf' />
          <Circle cx={24} cy={142} r={3} fill='#307ca2' />
        </Svg>
        <Svg width='100%' height='100%' style={StyleSheet.absoluteFill}>
          <Stroke animatedProps={paper} fill='#72cbe4' stroke='#f5ffff' strokeWidth={1.2} />
        </Svg>
      </Animated.View>
      <Desk motion={motion} />
    </>
  )
}

export default memo(AfterSchool)
