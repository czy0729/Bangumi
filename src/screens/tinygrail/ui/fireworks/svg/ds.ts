/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 经典烟花节奏与火星轨迹
 */
import { COLOR_SECTION, RAINBOW } from '../../theme'
import { ASCENT, GOLD } from '../ds'

export const LIGHT = RAINBOW[1]
export const BLOOM = 3150
const FINALE = 4850
export const DURATION = FINALE + ASCENT + BLOOM

const PALETTE = [
  { color: GOLD, light: RAINBOW[4] },
  { color: COLOR_SECTION.coral[0], light: RAINBOW[3] },
  { color: RAINBOW[5], light: RAINBOW[0] },
  { color: RAINBOW[2], light: RAINBOW[0] }
]

const CUES = [
  { x: 0.36, y: 0.31, delay: 0, jitter: 0, size: 0.94 },
  { x: 0.73, y: 0.44, delay: 1260, jitter: 150, size: 0.74 },
  { x: 0.24, y: 0.53, delay: 2240, jitter: 150, size: 0.65 },
  { x: 0.6, y: 0.25, delay: 3460, jitter: 220, size: 0.86 },
  { x: 0.5, y: 0.39, delay: FINALE, jitter: 0, size: 1.16 }
]

function makeSparks(count: number, seed: number) {
  let heads = ''
  let trails = ''
  let dust = ''
  let glints = ''
  for (let i = 0; i < count; i++) {
    const angle = i * 2.4 + seed
    const depth = ((i * 13 + seed) % count) / count
    const radius = 91 * Math.sqrt(1 - depth * depth)
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    const point = (t: number, fall: number = 0) =>
      `${(x * t).toFixed(1)} ${(y * t + fall).toFixed(1)}`
    const length = 0.08 + (i % 7) * 0.027
    heads += `M${point(1)}h0.1`
    trails += `M${point(1 - length, -3)}Q${point(1 - length / 2, -2.5)} ${point(1)}`
    dust += `M${point(1 - length * 0.55, -2)}h0.1M${point(1 - length * 1.3, -3)}h0.1`
    if (i % 5 === 0) glints += `M${point(1)}m-3 0h6m-3 -2v4`
  }
  return { heads, trails, dust, glints }
}

export const SPARKS = [
  { ...makeSparks(31, 1), offset: 0, reach: 1, fall: 0.24, life: 1 },
  { ...makeSparks(29, 4), offset: 48, reach: 0.88, fall: 0.17, life: 0.78 },
  { ...makeSparks(23, 7), offset: 115, reach: 0.72, fall: 0.29, life: 0.94 },
  { ...makeSparks(19, 3), offset: 190, reach: 0.51, fall: 0.13, life: 0.61 }
]

export function createBursts(random: () => number = Math.random) {
  const mirror = random() < 0.5
  const vary = (range: number) => (random() * 2 - 1) * range
  const colors = [...PALETTE]

  return CUES.map(({ x, y, delay, jitter, size }) => {
    const tint =
      delay === FINALE ? PALETTE[0] : colors.splice(Math.floor(random() * colors.length), 1)[0]
    return {
      ...tint,
      x: (mirror ? 1 - x : x) + vary(0.09),
      y: y + vary(0.07),
      size: size + vary(0.08),
      delay: delay + Math.round(vary(jitter)),
      angles: SPARKS.map(() => random() * 360)
    }
  })
}
