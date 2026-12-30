/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:40:55
 *
 * 首页日夜场景静态缩略图
 */
import { memo } from 'react'
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { RAIN } from '../scroll/rain/styles'
import { SAKURA } from '../scroll/sakura/styles'
import { SummerPreview } from '../scroll/summer'
import { WHEAT } from '../scroll/wheat/styles'
import { WINDMILL } from '../scroll/windmill/styles'

import type { Scene } from '../scroll/types'
import type { SceneryProps } from './types'

const SKY = {
  white: ['#fbfcfe', '#e3e8ee'],
  snow: ['#a4c6e2', '#f6fbff'],
  lake: ['#aed7ed', '#ffedca'],
  wheat: [WHEAT.sky, WHEAT.straw],
  sakura: [SAKURA.sky, SAKURA.mist],
  windmill: [WINDMILL.sky, WINDMILL.horizon],
  meadow: ['#75bce7', '#effcfa'],
  hanaikada: ['#abe0eb', '#fff5f7'],
  sunflower: ['#408ce4', '#c2f4ff'],
  afterSchool: ['#348dbd', '#e8fcfc'],
  tsukuyomi: ['#0c1025', '#414260'],
  cosmonaut: ['#5066ac', '#ffacaa'],
  ink: ['#0a1220', '#1c314b'],
  gold: ['#0c162c', '#514135'],
  rain: ['#171931', '#72517c'],
  aurora: ['#04091d', '#387887'],
  prayer: ['#111831', '#885673']
} satisfies Record<Exclude<Scene, 'summer'>, [string, string]>

const STARS =
  'M7 10h.3M24 6h.5M35 19h.2M46 8h.3M57 14h.4M71 5h.2M95 13h.6M112 24h.4M16 25h.3M78 28h.2'

function Landscape({ scene }: SceneryProps) {
  switch (scene) {
    case 'white':
    case 'ink': {
      const tone = scene === 'white' ? '#607b9a' : '#c2d4eb'
      return (
        <G stroke={tone} fill='none'>
          <Path
            d='M0 46Q22 41 43 17M0 50Q27 44 45 20M120 46Q98 41 77 17M120 50Q93 44 75 20'
            opacity={0.34}
          />
          <Circle cx={60} cy={30} r={14} strokeDasharray='1 3' opacity={0.7} />
          <Path
            d='M60 19L63 27L71 30L63 33L60 41L57 33L49 30L57 27Z'
            fill={tone}
            fillOpacity={0.2}
          />
          <Path d='M60 19V41L63 33L71 30L63 27Z' fill={tone} />
        </G>
      )
    }
    case 'afterSchool':
      return (
        <>
          <Path
            d='M0 31Q8 19 18 24Q26 10 43 24L52 29Q60 21 69 26Q83 4 99 23L120 31V45H0Z'
            fill='#f5ffff'
          />
          <Path d='M0 0H120V9Q89 20 62 12T0 17Z' fill='#217ba7' />
          <Path d='M0 15Q23 6 61 12T120 8M35 7L58 9M74 16L90 15' stroke='#affaff' fill='none' />
          <Path
            d='M66 21Q72 16 78 21L82 18V24L78 21Q72 25 66 21M48 17Q52 14 56 17L59 15V19L56 17Q52 20 48 17'
            fill='#fff'
          />
          <Path d='M0 26L33 31L48 36L75 34L94 27L120 24V44H0Z' fill='#aed9e3' />
          <Path d='M0 33H120V44H0Z' fill='#54b6ce' />
          <Path d='M43 35H58M63 37H73M51 39H66' stroke='#e6ffff' />
          <Path d='M0 30L31 34L54 44H0ZM68 44L90 32L120 27V44Z' fill='#69b2a9' />
          <Path d='M25 32H36V39H25ZM36 37H46V42H36ZM73 37H83V43H73Z' fill='#fff6da' />
          <Path d='M23 33L28 29H33L38 33ZM34 38L39 35H44L48 38Z' fill='#d78f79' />
          <Path d='M71 38L76 34H81L85 38Z' fill='#507e9d' />
          <Path d='M22 0V44M93 0V44M0 44H120' stroke='#52869e' strokeWidth={3} />
          <Path
            d='M0 0H15Q14 28 29 39L0 46ZM120 0H89C91 28 76 33 63 38Q95 51 120 38Z'
            fill='#fbffff'
          />
          <Path d='M102 0Q103 37 74 41Q110 40 106 0M0 4Q3 36 22 39L7 42Z' fill='#ceecfa' />
          <Path d='M0 46L120 45V60H0Z' fill='#f7d4a3' />
          <Path d='M32 47L49 45L51 55L34 58Z' fill='#fff' />
          <Path d='M8 45L27 43L30 54L11 57Z' fill='#328abc' />
          <Path
            d='M13 50L25 48M27 45C47 36 44 60 63 50'
            stroke='#fff'
            strokeWidth={1.4}
            fill='none'
          />
        </>
      )
    case 'sunflower':
      return (
        <>
          <Path
            d='M0 21Q6 15 16 18Q13 12 24 13Q24 5 33 7Q42 6 42 16Q51 14 50 21L64 24H0ZM74 25Q80 18 90 21Q92 15 99 18Q107 7 120 12V25Z'
            fill='#fffef3'
          />
          <Path d='M0 27H120V33H0Z' fill='#3276c7' />
          <Path d='M0 31Q65 33 120 30V60H0Z' fill='#ffe579' />
          <Path d='M0 39L32 45L53 40L79 47L120 36V60H0Z' fill='#47744c' />
          {[
            [3, 39, 6],
            [32, 39, 7],
            [60, 37, 5],
            [85, 38, 8],
            [116, 40, 7],
            [16, 50, 14],
            [48, 54, 11],
            [72, 56, 9],
            [103, 48, 16]
          ].map(([x, y, r]) => (
            <G key={x} transform={`translate(${x} ${y}) rotate(${x}) scale(${r / 10})`}>
              <Path
                d='M0 -10L2 -6L5 -9L5 -5L9 -6L7 -2L11 0L7 2L9 5L5 5L5 9L2 6L0 10L-2 6L-6 9L-5 5L-9 6L-7 2L-10 0L-6 -2L-9 -6L-5 -5L-5 -9L-2 -6Z'
                fill='#ffcc42'
                stroke='#fff19a'
              />
              <Circle r={5} fill='#784323' />
              <Circle cy={1} r={3.5} fill='#ac6b29' />
            </G>
          ))}
        </>
      )
    case 'hanaikada':
      return (
        <>
          <Path d='M0 31H120V60H0Z' fill='#60998c' />
          <Path d='M0 31H120V40Q43 35 0 41Z' fill='#b3dcc7' />
          <Path d='M0 32H56Q-2 44 15 48L0 53ZM120 32H64Q11 44 39 47T0 60H120Z' fill='#f9cbd6' />
          <Path d='M120 28Q99 28 81 34Q88 41 120 41Z' fill='#517866' />
          <Path d='M120 26Q98 26 81 34L92 35L106 32L101 36L120 37Z' fill='#a4bc71' />
          <Path d='M119 0Q49 0 8 17M88 3L108 13' fill='none' stroke='#946775' strokeWidth={2} />
          <G strokeLinecap='round'>
            <Path
              d='M6 17l9 -3M22 10l17 -4M45 8h6M66 2h12M86 6l7 2M100 2l12 3M114 12l4 5'
              stroke='#f7b4c9'
              strokeWidth={8}
            />
            <Path
              d={STARS}
              transform='translate(0 31) scale(1 .22)'
              stroke='#fff'
              strokeWidth={5}
            />
            <Path
              d='M9 43h5M26 42h3M43 39h8M44 53h6M61 47h7M80 51h5M103 46h9M96 57h6M35 9h3M106 7h4'
              stroke='#fff5f7'
              strokeWidth={3}
            />
            <Path
              d='M16 55h4M32 56h7M43 44h3M58 51h4M66 56h7M85 44h5M103 52h8M16 24l2 -1M92 20l3 -2'
              stroke='#ec9db6'
              strokeWidth={2}
            />
          </G>
        </>
      )
    case 'meadow':
      return (
        <>
          <Path d='M80 0H120L48 41H20Z' fill='#fffde5' opacity={0.42} />
          <Path d={STARS} stroke='#fff' strokeLinecap='round' />
          <Path d='M0 37Q21 34 54 38T120 35V60H0Z' fill='#b6dbf4' />
          <Path d='M0 40Q55 51 120 38V60H0Z' fill='#9dbeea' />
          <Path d='M0 46Q23 39 62 54L120 43V60H0Z' fill='#99abdc' opacity={0.4} />
          <Circle cx={96} cy={7} r={16} fill='#fff4c9' opacity={0.45} />
          <Path d='M98 0H110L46 53L22 60Z' fill='#ffdcc8' opacity={0.33} />
          <Path
            d='M9 24q2 -6 9 -6q-2 6 -9 6M36 9l5 -4q1 5 -5 4M98 25q-1 -6 7 -9q0 8 -7 9M76 31l5 -5q0 6 -5 5'
            fill='#639ee4'
          />
          <G strokeLinecap='round' stroke='#d4efff'>
            <Path d={STARS} transform='translate(0 36) scale(1 .45)' strokeWidth={4} />
            <Path d={STARS} transform='translate(0 48) scale(1 .48)' strokeWidth={8} />
          </G>
        </>
      )
    case 'cosmonaut':
      return (
        <>
          <Defs>
            <LinearGradient id='cape' x2='44%' y2='92%'>
              <Stop offset='0' stopColor='#fff0cc' />
              <Stop offset='0.45' stopColor='#ef898a' />
              <Stop offset='1' stopColor='#1d2f52' />
            </LinearGradient>
            <LinearGradient
              id='capeShadow'
              gradientUnits='userSpaceOnUse'
              x1='79'
              y1='2'
              x2='81'
              y2='15'
            >
              <Stop offset='0' stopColor='#191e41' stopOpacity={0} />
              <Stop offset='0.48' stopColor='#191e41' stopOpacity={0.42} />
              <Stop offset='1' stopColor='#101d37' stopOpacity={0.74} />
            </LinearGradient>
          </Defs>
          <Path d='M0 20Q60 16 120 20V60H0Z' fill='url(#cape)' />
          <Path
            d='M0 28Q48 19 101 22L43 29 55 32 38 34 51 40 92 47 56 55 72 60H0Z'
            fill='url(#cape)'
          />
          <Path d='M79 0H120V60L73 48 75 28Z' fill='url(#capeShadow)' />
          <Path d='M72 48q2-2 0-4l2-5-1-3 2-8 1-7 3-14-2 14-1 7-1 8v4l-1 4 1 4Z' fill='#ffe7cf' />
          <Circle cx={79} cy={7} r={5} fill='#ff9868' opacity={0.4} />
          <Circle cx={79} cy={7} r={1.8} fill='#fffde2' />
        </>
      )
    case 'tsukuyomi':
      return (
        <>
          <Path d='M24 14h.4M42 23h.3M78 13h.5M91 21h.2' stroke='#c9d3ec' strokeLinecap='round' />
          <Path d='M0 32H120V60H0Z' fill='#10162b' />
          <Path d='M0 32H120' stroke='#ebc494' strokeWidth={1.5} strokeDasharray='1 2 2 3 1 2' />
          <Path
            d='M5 42v4M34 38v2M45 48v5M76 37v2M91 43v4M115 48v5'
            stroke='#ffda99'
            strokeWidth={3}
            opacity={0.5}
          />
          <Path
            d='M5 38v3M34 35v2M45 43v4M76 34v2M91 39v3M115 43v4'
            stroke='#fff3ca'
            strokeWidth={3}
          />
          <Path d='M16 0H22L21 39H14ZM98 0H104L106 39H99Z' fill='#66232b' />
          <Path d='M0 0H120V2Q60 13 0 2Z' fill='#842e2b' />
          <Path d='M0 2Q60 13 120 2' stroke='#341322' strokeWidth={2} fill='none' />
          <Path d='M15 25H21V40H14ZM99 25H105L106 40H99Z' fill='#070916' />
        </>
      )
    case 'snow':
      return (
        <>
          <Circle cx={78} cy={19} r={13} fill='#fff' opacity={0.28} />
          <Circle cx={78} cy={19} r={8} fill='#fffbe9' />
          <Path d='M0 36L23 22L42 35L57 28L85 40L108 27L120 33V60H0Z' fill='#91adc9' />
          <Path
            d='M0 36L23 22L41 35L25 29L21 32L18 28ZM0 41Q28 30 68 45T120 37V60H0Z'
            fill='#e3eff9'
          />
          <Path d='M0 47Q27 54 63 45T120 44V60H0Z' fill='#fff' />
          <Path d='M20 46L26 35H23L29 24L35 35H32L38 46ZM10 44L16 31L22 44Z' fill='#6587a7' />
          <Path d={STARS} stroke='#fff' strokeWidth={2.5} strokeLinecap='round' />
        </>
      )
    case 'lake':
      return (
        <>
          <Circle cx={49} cy={25} r={11} fill='#fff9de' />
          <Path d='M0 22Q27 24 45 34Q84 34 95 24T120 25V38H0Z' fill='#8db5cb' />
          <Path d='M0 35H120V60H0Z' fill='#6fa4c0' />
          <Path
            d='M0 44L41 42L12 46ZM68 39H120V44ZM94 49L120 46V51ZM6 58L52 54H88Z'
            fill='#a9dae1'
          />
          <Path
            d='M39 36H60M32 39H55M44 42H64M37 46H52M42 50H59M34 54H45'
            stroke='#ffe6a8'
            strokeWidth={2}
            strokeLinecap='round'
          />
          <Path d='M78 35H98L94 39H82ZM87 15V33H76Z' fill='#fff' />
        </>
      )
    case 'wheat':
      return (
        <>
          <Path d='M0 24C44 25 50 52 120 22V60H0Z' fill={WHEAT.straw} />
          <Path d='M0 35Q66 54 120 32V60H0Z' fill={WHEAT.honey} opacity={0.55} />
          <Path d='M0 38Q50 56 120 37Q52 60 0 42Z' fill={WHEAT.light} />
          {[
            [4, 12, 0.88],
            [20, 16, 1.1],
            [38, 23, 0.68],
            [57, 30, 0.55],
            [77, 22, 0.72],
            [96, 14, 0.96]
          ].map(([x, angle, scale]) => (
            <G key={x} transform={`translate(${x} 61) rotate(${angle}) scale(${scale})`}>
              <Path d='M0 0V-39' stroke={WHEAT.amber} strokeWidth={1.6} />
              <Path
                d='M0 -14Q-9 -18 -6 -24Q0 -21 0 -14M0 -20Q9 -23 6 -29Q0 -26 0 -20M0 -25Q-9 -29 -6 -35Q0 -32 0 -25M0 -30Q8 -35 5 -40Q0 -36 0 -30M0 -36Q-5 -40 -2 -46Q2 -42 0 -36'
                fill={WHEAT.amber}
              />
            </G>
          ))}
        </>
      )
    case 'sakura':
      return (
        <>
          <Path d='M0 38Q22 23 58 33T120 29V60H0Z' fill={SAKURA.blush} />
          <Path
            d='M0 29L24 12L51 6M18 16L26 23L43 20'
            stroke={SAKURA.bark}
            strokeWidth={3}
            fill='none'
          />
          <Path d='M0 0H65Q66 14 49 11Q41 21 30 14Q19 26 10 20L0 25Z' fill={SAKURA.petal} />
          <Path d='M0 0H57Q51 12 38 6Q34 15 23 9Q10 20 0 12Z' fill={SAKURA.blush} />
          <Path d='M0 50H120M17 51V60M86 51V60' stroke={SAKURA.steel} strokeWidth={3} />
          <Path d='M33 48V38Q33 33 40 33H97Q105 33 110 48Z' fill={SAKURA.ivory} />
          <Path d='M38 39H102' stroke={SAKURA.steel} strokeWidth={6} strokeDasharray='8 3' />
          <Path d='M33 45H108' stroke={SAKURA.bud} strokeWidth={2} />
          <Path
            d='M46 25l3 -2M67 13l3 2M79 27l3 -2M16 35l2 -1'
            stroke={SAKURA.petal}
            strokeWidth={3}
            strokeLinecap='round'
          />
        </>
      )
    case 'windmill':
      return (
        <>
          <Path d='M64 21Q71 12 77 16Q88 1 99 15Q113 12 118 21Z' fill={WINDMILL.white} />
          <Path d='M0 33Q35 48 74 36T120 35V60H0Z' fill={WINDMILL.ridge} />
          <Path d='M0 39Q50 36 120 54V60H0Z' fill={WINDMILL.meadow} />
          <Path d='M0 52Q60 60 120 42V60H0Z' fill={WINDMILL.grass} />
          <Path d='M34 24H44L47 46H31Z' fill={WINDMILL.white} />
          <Path d='M32 25L39 17L46 25ZM37 46V39H41V46Z' fill={WINDMILL.slate} />
          {[35, 125, 215, 305].map(angle => (
            <Path
              key={angle}
              transform={`rotate(${angle} 39 24)`}
              d='M39 24V4H44L42 19H39'
              fill={WINDMILL.white}
              stroke={WINDMILL.slate}
            />
          ))}
          <Circle cx={39} cy={24} r={3} fill={WINDMILL.sun} />
        </>
      )
    case 'gold':
      return (
        <G fill='#ffd6ae'>
          <Path d={STARS} stroke='#ffeacf' strokeLinecap='round' strokeWidth={1.6} />
          <Path d='M23 31L76 5L26 32ZM69 24L99 10L71 25Z' />
          <Circle cx={24} cy={31} r={3} />
          <Path d='M0 38Q29 58 72 43T120 36V60H0Z' opacity={0.4} />
          <Path d='M0 48Q36 36 65 49T120 44V60H0Z' opacity={0.65} />
          <Path
            d='M0 56Q61 61 120 39'
            fill='none'
            stroke='#fff0d1'
            strokeWidth={2}
            strokeDasharray='1 2'
          />
        </G>
      )
    case 'rain':
      return (
        <>
          <Path
            d='M0 12H18V24H33V7H47V30H61V21H75V11H91V26H105V16H120V60H0Z'
            fill={RAIN.pavement}
          />
          <Path d='M10 19V35M36 13V34M81 20H88V32M104 33H118' stroke={RAIN.rose} strokeWidth={3} />
          <Path d='M19 29H31M44 8V28M75 16V34M110 19V27' stroke={RAIN.cyan} strokeWidth={2} />
          <Path d='M0 39H120V60H0Z' fill={RAIN.violet} opacity={0.22} />
          <Path
            d='M5 42H16M9 46H14M31 42H44M34 48H42M36 53H38M78 42H94M83 46H92M86 52H90'
            stroke={RAIN.rose}
            strokeWidth={2}
          />
          <Path
            d='M17 42H31M22 47H29M72 42H77M107 47H116M105 43H120'
            stroke={RAIN.cyan}
            strokeWidth={2}
          />
          <Path
            d='M9 2L4 14M26 7L21 19M49 17L44 29M64 4L59 16M81 31L76 43M99 8L94 20M112 28L107 40M27 32L21 45'
            stroke={RAIN.mist}
            opacity={0.6}
          />
        </>
      )
    case 'aurora':
      return (
        <>
          <Defs>
            <LinearGradient id='grailPreviewCurtain' x1='0' y1='0' x2='0' y2='100%'>
              <Stop offset='0' stopColor='#7255db' stopOpacity={0} />
              <Stop offset='0.6' stopColor='#14dfc4' stopOpacity={0.58} />
              <Stop offset='1' stopColor='#92ffc0' />
            </LinearGradient>
          </Defs>
          <Path d='M0 0H120V11C73 9 61 56 0 26Z' fill='url(#grailPreviewCurtain)' />
          <Path d='M0 5Q47 33 120 0V15Q50 44 0 10Z' fill='#b595ff' opacity={0.4} />
          <Path d={STARS} stroke='#e4faff' strokeLinecap='round' />
          <Path d='M0 40L16 34L44 48L66 41L84 46L104 28L120 39V60H0Z' fill='#101e37' />
          <Path d='M87 44L104 28L120 39L107 34L103 37L101 34Z' fill='#aedfe8' />
        </>
      )
    case 'prayer':
      return (
        <>
          <Circle cx={79} cy={23} r={21} fill='#da92c1' opacity={0.18} />
          <Circle cx={79} cy={23} r={15} fill='#e0c1cb' />
          <Path d={STARS} stroke='#fff0dd' strokeLinecap='round' />
          <Path d='M0 31H14V37H24V30H39V39H62V35H74V42H91V28H107V36H120V60H0Z' fill='#323053' />
          <Path
            d='M0 45H120V60H0ZM13 45L23 12L33 45H28L23 32L18 45ZM17 27H29V30H17Z'
            fill='#111831'
          />
          <Path d='M56 45Q55 37 60 33L59 26L63 29H68L72 26L71 34Q75 39 74 45Z' fill='#111831' />
          <Path d='M60 44Q48 45 49 38T43 34' stroke='#111831' strokeWidth={3} fill='none' />
          <Path
            d='M6 38H9M34 35H37M80 46H83M97 34H100M106 41H109'
            stroke='#ffc59f'
            strokeWidth={2}
          />
        </>
      )
  }
}

function Scenery({ scene }: SceneryProps) {
  if (scene === 'summer') return <SummerPreview />

  const [top, bottom] = SKY[scene]
  const id = `grailPreview-${scene}`
  return (
    <Svg width='100%' height='100%' viewBox='0 0 120 60' preserveAspectRatio='xMidYMid slice'>
      <Defs>
        <LinearGradient id={id} x1='0' y1='0' x2='0' y2='100%'>
          <Stop offset='0' stopColor={top} />
          <Stop offset='1' stopColor={bottom} />
        </LinearGradient>
      </Defs>
      <Rect width={120} height={60} fill={`url(#${id})`} />
      <Landscape scene={scene} />
    </Svg>
  )
}

export default memo(Scenery)
