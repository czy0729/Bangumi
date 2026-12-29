/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 向日葵：积云、海岸与夏日花田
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
  Stop,
  Use
} from 'react-native-svg'
import { stl } from '@utils'
import { CLUSTERS } from './ds'
import { useSunflower, useSway } from './hooks'
import { field, petals, seeds } from './utils'
import { styles } from './styles'

import type { SeededSceneProps } from '../backdrop/types'
import type { ClusterProps } from './types'

const WIDE = { width: '100%', height: '100%', preserveAspectRatio: 'none' } as const
const PETALS = petals(3298)
const SEEDS = seeds()

function Clouds() {
  return (
    <Svg {...WIDE} viewBox='-16 0 464 176'>
      <Defs>
        <LinearGradient id='cloudBlue' x2='0' y2='100%'>
          <Stop offset='0' stopColor='#fffef7' />
          <Stop offset='.55' stopColor='#c4edff' />
          <Stop offset='1' stopColor='#88ccef' />
        </LinearGradient>
      </Defs>
      <Path
        d='M-20 110L-6 108Q-1 98 12 101L19 96L16 93Q22 86 32 89Q33 82 45 84L50 81L45 78L52 73L49 70Q50 62 63 63L60 60L65 56L72 58
          Q76 48 84 54Q86 46 97 49Q103 39 111 49Q124 42 128 53L126 58Q140 56 138 65Q148 68 140 76L148 79L145 85Q160 83 161 94
          L179 99L173 101Q186 102 188 111L204 116L199 120L211 126Q231 119 240 129L256 128L266 137L280 143L260 150L93 157L-20 148Z'
        fill='url(#cloudBlue)'
      />
      <Path
        d='M-22 124L9 114L24 116L18 110L30 105L44 107L51 100L66 99L60 95L63 90L57 89L74 82L84 83L81 78L95 73L104 64L117 68L112 72L129 71L126 77
          L117 82L128 81Q138 82 134 91L128 94L141 94L154 102L142 107L166 108L158 114L175 119L157 124L183 128L168 136L190 138L160 146L98 144L51 151L-22 146Z'
        fill='#a1dbf6'
      />
      <Path
        d='M-22 111L-6 107Q-3 98 10 102L16 96L27 95L25 91Q31 83 50 88L46 81L55 78L54 69L48 70L54 63L64 63L61 60L66 56L72 57Q76 48 84 53
          Q86 46 96 49Q102 39 112 48Q124 42 127 53L123 57L135 59L139 65L123 62L117 66L108 62L100 64L94 71L83 71L91 74L78 77L81 82L69 81
          L56 89L63 91L61 98L74 96L67 101L48 102L45 108L33 107L26 111L12 110L16 114L0 115Z'
        fill='#fffef9'
      />
      <Path
        d='M-16 137L13 130Q20 121 38 125L34 121L46 118Q49 107 64 114L74 107L80 109L83 103L96 105L105 99L102 96Q119 88 123 102L113 103L118 106
          L102 111L100 116L88 114L81 119L95 118L103 123L75 128L78 131L62 134L47 132L32 137ZM131 84L143 78L145 83L154 85L160 94L149 91L143 94L139 89L128 92Z
          M147 108L158 99L173 102L167 105L185 110L174 112L180 116L165 113L159 109ZM96 137L121 128L133 129L128 133L152 132L137 138L113 137L104 141Z'
        fill='#e9faff'
      />
      <Path
        d='M245 151L267 141L276 134L285 135L284 130L297 126L303 129L314 118L325 121L320 115L332 111L331 104L348 99L345 96L351 91L361 94
          Q369 82 379 87L388 82L403 85L401 77L416 73L420 67L433 68L439 60L456 57V154L401 160L321 152Z'
        fill='url(#cloudBlue)'
      />
      <Path
        d='M264 144L280 134L287 136L286 130L296 126L303 129Q313 113 326 121L322 115L338 111L332 105L346 99L353 101L347 96Q350 89 360 94Q367 82 383 87
          L392 82L402 86L401 78L414 74L420 68L432 69L441 60L455 57L453 72L438 73L429 80L420 79L420 87L408 88L399 94L386 93L391 99L372 99L364 106
          L354 105L345 115L334 116L340 120L327 122L318 129L311 127L304 134L292 133L293 138ZM353 131L369 122L377 124L392 113L405 114L399 110L420 102
          L437 103L432 110L417 110L415 115L405 118L408 120L382 125L387 128Z'
        fill='#fffef7'
      />
      <Path
        d='M-15 40L26 31L38 33L82 24L50 32L43 33L35 38L32 35ZM112 17L127 19L133 24L158 29L153 30L173 36L166 37L149 31L141 32Z
          M265 82L288 72L294 74L309 66L315 67L327 62L321 67L311 69L299 77L291 76ZM342 53L361 45L369 46L366 42L390 34L384 41L374 44L372 48Z
          M198 100L207 100L226 105L220 106ZM253 45L261 43L257 46ZM289 109L302 105L300 109ZM50 48L56 47L53 50ZM176 78L181 76L180 79Z'
        fill='#f4fcff'
      />
      <Path
        d='M-20 158L29 155L35 150L50 152L76 148L64 154L115 152L97 157L145 156L156 151L181 151L190 142L208 145L216 139L240 144L230 148L260 150L266 146
          L285 148L279 153L338 151L352 144L376 145L366 149L398 144L453 148V167L362 164L340 167L295 163L247 166L164 162L95 166L-20 163Z'
        fill='#e1f8fb'
        opacity={0.76}
      />
    </Svg>
  )
}

function Cluster({ cluster: { x, flowers }, motion }: ClusterProps) {
  const sway = useSway(motion, x)
  const id = `sunflower${x}`
  return (
    <Animated.View
      style={stl(styles.cluster, { left: `${((x - 72) / 432) * 100}%` }, sway)}
      renderToHardwareTextureAndroid
    >
      <Svg {...WIDE} viewBox={`${x - 72} 210 144 210`}>
        <Defs>
          <G id={id}>
            {PETALS.map(props => (
              <Path key={props.fill} {...props} />
            ))}
            <Circle r={25} fill='#a35a23' />
            <Path
              d='M-24 5Q-26 -13 -10 -21L0 -24L7 -21L11 -22Q25 -14 24 2L19 13L18 7Q14 -6 1 -7L-11 -4L-19 9L-17 16Z'
              fill='#563820'
            />
            <Path d='M-15 14Q-21 1 -5 -6Q13 -11 17 8L11 16L4 20L-9 18Z' fill='#bf7c29' />
            <Path d='M-21 4Q-15 19 -2 19L8 17L1 23L-11 21Z' fill='#ecaa38' />
            <Path d={SEEDS} stroke='#ffda68' strokeWidth={1.6} opacity={0.52} />
          </G>
        </Defs>
        {flowers.map(([cx, cy, r, tilt, aspect]) => (
          <G key={cx} transform={`translate(${cx} ${cy}) scale(${r / 50})`}>
            <Path d='M-2 0Q13 85 -22 230H-11Q18 90 3 0Z' fill='#4e7338' />
            <Path
              d='M4 75Q-11 37 -55 54L-43 60L-46 64Q-31 83 4 75M4 109Q13 64 65 65L51 74L55 79Q39 103 4 109M0 134Q-39 93 -64 116Q-44 153 0 134'
              fill='#34644a'
            />
            <Path
              d='M2 74L-55 54Q-14 36 2 74M5 107L65 65Q18 65 5 107M0 134L-64 116L-40 108L-25 115Z'
              fill='#8caa44'
            />
            <Use href={`#${id}`} transform={`rotate(${tilt}) scale(${aspect} 1)`} />
          </G>
        ))}
      </Svg>
    </Animated.View>
  )
}

function Sunflower(props: SeededSceneProps) {
  const motion = useSunflower(props)
  const { seed } = props
  const strokes = useMemo(() => field(seed), [seed])
  return (
    <>
      <Svg {...WIDE} viewBox='0 0 432 420'>
        <Defs>
          <LinearGradient id='coastSky' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#408ce4' />
            <Stop offset='.53' stopColor='#6dc5f6' />
            <Stop offset='1' stopColor='#c2f4ff' />
          </LinearGradient>
          <LinearGradient id='coastWater' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#56b4ee' />
            <Stop offset='.6' stopColor='#376ed0' />
            <Stop offset='1' stopColor='#274ba9' />
          </LinearGradient>
          <LinearGradient id='coastField' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#fff699' />
            <Stop offset='.27' stopColor='#ffdc66' />
            <Stop offset='.58' stopColor='#d6ba47' />
            <Stop offset='1' stopColor='#597e46' />
          </LinearGradient>
        </Defs>
        <Rect width={432} height={178} fill='url(#coastSky)' />
        <Rect y={176} width={432} height={22} fill='url(#coastWater)' />
        <Path
          d='M2 180H58L30 181ZM102 184H130L114 185ZM235 179H310L261 180ZM321 183H353L340 184Z'
          fill='#aeebff'
        />
        <Path
          d='M313 192L340 186L349 180L356 184L374 175L388 177L392 170L404 171L411 164L424 166L432 158V198Z'
          fill='#579fa0'
        />
        <Path
          d='M358 193L379 184L386 185L395 176L401 178L410 174L412 176L426 168L432 169V199Z'
          fill='#488772'
        />
        <Path
          d='M0 191L30 189L32 191L61 190L79 192L113 191L131 193L190 192L220 194L274 190L288 192L345 189L382 191L412 188L432 190V420H0Z'
          fill='url(#coastField)'
        />
        <Path d='M0 231Q80 244 129 324L221 379L367 297L432 222V420H0Z' fill='#779645' />
        <Path d='M0 272L49 293L95 358L204 396L298 370L378 309L432 278V420H0Z' fill='#34664e' />
        {strokes.map(path => (
          <Path key={path.fill} {...path} />
        ))}
      </Svg>
      <Animated.View style={stl(styles.clouds, motion.clouds)} renderToHardwareTextureAndroid>
        <Clouds />
      </Animated.View>
      {CLUSTERS.map(cluster => (
        <Cluster key={cluster.x} cluster={cluster} motion={motion} />
      ))}
      <Svg {...WIDE} style={styles.haze} viewBox='0 0 432 420'>
        <Defs>
          <RadialGradient id='fieldHaze'>
            <Stop offset='0' stopColor='#fffde7' stopOpacity={0.97} />
            <Stop offset='.57' stopColor='#fff9dc' stopOpacity={0.88} />
            <Stop offset='.78' stopColor='#fff6ca' stopOpacity={0.62} />
            <Stop offset='1' stopColor='#fff6ca' stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id='fieldEdge' x2='0' y2='100%'>
            <Stop offset='0' stopColor='#e3e8ee' stopOpacity={0} />
            <Stop offset='1' stopColor='#e3e8ee' />
          </LinearGradient>
        </Defs>
        <Ellipse cx={216} cy={303} rx={195} ry={109} fill='url(#fieldHaze)' />
        <Rect y={387} width={432} height={33} fill='url(#fieldEdge)' />
      </Svg>
    </>
  )
}

export default memo(Sunflower)
