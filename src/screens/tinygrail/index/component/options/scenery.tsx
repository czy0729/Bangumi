/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:40:55
 *
 * 首页日夜场景静态缩略图
 */
import { memo } from 'react'
import Svg, { Path, Rect } from 'react-native-svg'

import type { Scene } from '../scroll/types'
import type { SceneryProps } from './types'

const SEAL =
  'M60 13L71 30L60 47L49 30ZM60 19L53 30L60 41ZM0 45Q26 40 42 18Q30 43 0 48ZM120 45Q94 40 78 18Q90 43 120 48Z'

const SCENERY: Record<Scene, [sky: string, ...layers: [fill: string, path: string][]]> = {
  white: ['#f1f5fa', ['#7592ad', SEAL]],
  snow: [
    '#afd4ef',
    ['#799cbc', 'M0 35L24 16L49 36L63 26L90 41L110 24L120 30V60H0Z'],
    [
      '#fff',
      'M0 39Q24 30 60 42T120 36V60H0ZM10 27L24 16L37 26L24 22ZM87 16a7 7 0 1 1-14 0a7 7 0 1 1 14 0'
    ],
    ['#547a99', 'M10 47L17 31L24 47ZM25 49L36 26L47 49Z']
  ],
  lake: [
    '#ffe6bf',
    ['#fffdf0', 'M62 24a11 11 0 1 1-22 0a11 11 0 1 1 22 0'],
    ['#76acc7', 'M0 22Q26 23 44 33Q67 37 94 24T120 27V60H0Z'],
    [
      '#fff4cf',
      'M37 36H69L39 39ZM48 41H62L44 44ZM35 48L59 46L55 49ZM78 35H98L94 39H82ZM87 15V33H76Z'
    ]
  ],
  meadow: [
    '#91ceef',
    ['#fff3c5', 'M83 0H108L42 45H28ZM113 0H120L65 40Z'],
    ['#809fd8', 'M0 33Q40 28 70 39Q95 31 120 33V60H0Z'],
    [
      '#e2f5ff',
      'M7 44l5-4 4 5-5 3ZM25 56l3-9 8 3-4 6ZM45 38l6-5-1 6ZM59 50l6-6 5 7-7 3ZM82 40l6-5-1 7ZM98 53l6-8 6 5-5 6Z'
    ]
  ],
  afterSchool: [
    '#7dc9e5',
    ['#f8fcff', 'M22 25Q38 6 51 21L77 27ZM0 0H23Q25 38 0 47ZM120 0H102Q101 34 120 43Z'],
    ['#38829e', 'M0 30H120V45H0ZM28 0H31V30H28ZM89 0H92V30H89Z'],
    ['#f3b579', 'M0 45H120V60H0ZM40 38H60V45H40ZM67 41H82V45H67Z']
  ],
  wheat: [
    '#b9dff5',
    ['#efba59', 'M0 26Q56 53 120 23V60H0Z'],
    ['#fff0ad', 'M25 52L17 18L25 23L29 39ZM64 58L56 14L66 23L69 40ZM88 56L95 20L99 29L97 41Z']
  ],
  sakura: [
    '#ffe0ec',
    ['#e390ab', 'M0 0H95L68 9L36 14L21 24L0 25ZM0 46H120V60H0Z'],
    ['#546989', 'M27 43V29Q27 24 34 24H85L99 40V43ZM35 29H81V36H35ZM24 46H104V48H24Z']
  ],
  windmill: [
    '#a4dbfa',
    ['#79b782', 'M0 38Q40 29 120 45V60H0Z'],
    ['#fff', 'M42 25L46 48H31L36 25ZM39 23L16 18L19 12ZM39 23L44 1L50 4ZM39 23L62 28L59 34Z']
  ],
  hanaikada: [
    '#91d0dc',
    ['#fff0f5', 'M0 0H85L61 9L23 14L0 25ZM21 39L33 37L24 42ZM74 34L88 29L79 37Z'],
    ['#ed93af', 'M4 49L44 45L30 51ZM54 39L66 37L61 42ZM73 53L109 45L94 54Z']
  ],
  sunflower: [
    '#61afea',
    ['#68914e', 'M0 30Q65 40 120 27V60H0Z'],
    [
      '#ffcf48',
      'M39 29a13 13 0 1 1-26 0a13 13 0 1 1 26 0M79 38a15 15 0 1 1-30 0a15 15 0 1 1 30 0M111 22a10 10 0 1 1-20 0a10 10 0 1 1 20 0'
    ],
    [
      '#794424',
      'M32 29a6 6 0 1 1-12 0a6 6 0 1 1 12 0M71 38a7 7 0 1 1-14 0a7 7 0 1 1 14 0M106 22a5 5 0 1 1-10 0a5 5 0 1 1 10 0'
    ]
  ],
  ink: ['#13233b', ['#c2d4eb', SEAL]],
  gold: [
    '#101c34',
    ['#544035', 'M0 39Q29 24 63 40T120 30V60H0Z'],
    [
      '#ffd59c',
      'M0 39Q29 24 63 40T120 30Q99 58 63 42T0 39ZM0 52Q41 37 78 55Q32 42 0 55ZM32 6L34 13L40 15L34 17L32 24L30 17L24 15L30 13ZM86 24L111 6L90 24Z'
    ]
  ],
  tsukuyomi: [
    '#303355',
    ['#10162b', 'M0 32H120V60H0Z'],
    ['#ac483d', 'M0 0H120V3Q60 13 0 3ZM15 5H22L20 42H13ZM98 5H105L107 42H100Z'],
    [
      '#ffe3a1',
      'M67 20a7 7 0 1 1-14 0a7 7 0 1 1 14 0M6 36h3v4H6ZM30 40h4v6h-4ZM45 34h3v4h-3ZM57 46h6v7h-6ZM74 37h4v5h-4ZM91 43h3v4h-3ZM110 35h4v6h-4Z'
    ]
  ],
  summer: [
    '#142952',
    ['#0b252a', 'M0 31Q49 61 120 37V60H0Z'],
    ['#fff3c8', 'M96 15a7 7 0 1 1-14 0a7 7 0 1 1 14 0M76 32H100L82 34ZM83 37H95L89 39Z'],
    [
      '#d8ff7f',
      'M12 29h3v3h-3ZM27 44h4v4h-4ZM42 23h2v2h-2ZM50 36h3v3h-3ZM71 49h3v3h-3ZM105 33h3v3h-3Z'
    ]
  ],
  cosmonaut: [
    '#e28d97',
    ['#ffcd99', 'M0 21Q56 13 120 21V60H0Z'],
    ['#3b486e', 'M0 25L55 20L29 29L53 36L33 44L92 53L120 51V60H0Z'],
    ['#fff6da', 'M66 51L81 11L73 51ZM85 9a3 3 0 1 1-6 0a3 3 0 1 1 6 0']
  ],
  rain: [
    '#41385d',
    ['#171931', 'M0 30H16V20H33V42H51V25H79V36H92V17H120V60H0Z'],
    [
      '#efb0bb',
      'M14 0L4 25L12 0ZM48 6L34 42L46 6ZM80 0L69 29L78 0ZM112 4L98 40L110 4ZM17 51H46L22 54ZM67 45H95L82 48Z'
    ]
  ],
  aurora: [
    '#101b32',
    ['#6edace', 'M0 5Q30 48 72 17T120 12Q102 7 69 31T0 5Z'],
    ['#d7f2ff', 'M0 48L29 29L53 45L79 35L95 43L120 29V60H0Z']
  ],
  prayer: [
    '#594e73',
    ['#ffeac9', 'M96 18a10 10 0 1 1-20 0a10 10 0 1 1 20 0'],
    ['#121932', 'M0 51L17 43V23L27 6L37 23V42L56 50L90 36L120 46V60H0Z']
  ]
}

function Scenery({ scene }: SceneryProps) {
  const [sky, ...layers] = SCENERY[scene]
  return (
    <Svg width='100%' height='100%' viewBox='0 0 120 60' preserveAspectRatio='xMidYMid slice'>
      <Rect width={120} height={60} fill={sky} />
      {layers.map(([fill, d]) => (
        <Path key={fill} fill={fill} d={d} fillRule='evenodd' />
      ))}
    </Svg>
  )
}

export default memo(Scenery)
