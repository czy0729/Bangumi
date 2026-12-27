/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 烟花配色、触发阈值与分段编排
 */
import { COLOR_ACCENT, COLOR_SECTION, RAINBOW } from '../theme'

export const GOLD = COLOR_ACCENT[1]
export const ASCENT = 1120
export const MIN_REFINE = 15

const PALETTE = [GOLD, COLOR_SECTION.coral[0], RAINBOW[5], RAINBOW[2], RAINBOW[0], RAINBOW[3]]

function cue(time: number, x: number, y: number, size: number) {
  return { time, x, y, size }
}

const OPENINGS = [
  [cue(0, 0.46, 0.29, 1.02)],
  [cue(0, 0.24, 0.42, 0.64), cue(340, 0.74, 0.33, 0.76)],
  [cue(0, 0.35, 0.52, 0.52), cue(920, 0.6, 0.24, 0.86)]
]

const INTERLUDES = [
  [cue(1780, 0.76, 0.48, 0.68), cue(3180, 0.3, 0.32, 0.86)],
  [cue(1870, 0.2, 0.49, 0.54), cue(2340, 0.47, 0.33, 0.62), cue(2860, 0.76, 0.22, 0.72)],
  [cue(2050, 0.48, 0.36, 1.06)]
]

const FINISHES = [
  [cue(4710, 0.5, 0.35, 1.16)],
  [cue(4360, 0.28, 0.31, 0.76), cue(4800, 0.7, 0.38, 0.87)],
  [cue(4140, 0.22, 0.5, 0.53), cue(4510, 0.78, 0.5, 0.53), cue(5380, 0.5, 0.26, 1.1)]
]

const PARTS = [OPENINGS, INTERLUDES, FINISHES]

export function createShow(random: () => number = Math.random, previous: readonly number[] = []) {
  const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)]
  const vary = (range: number) => (random() * 2 - 1) * range
  const mirror = random() < 0.5
  const tempo = 1 + vary(0.08)
  const sequence = PARTS.map((part, i) =>
    pick(part.map((_, n) => n).filter(n => n !== previous[i]))
  )
  const cues = PARTS.flatMap((part, i) => part[sequence[i]])
  let colors = [...PALETTE]
  const wind = vary(0.018)
  const bursts = cues.map(({ time, x, y, size }, index) => {
    const finale = index === cues.length - 1
    if (!colors.length) colors = [...PALETTE]
    const color = finale ? GOLD : pick(colors)
    colors = colors.filter(value => value !== color)
    const delay = time ? Math.round(time * tempo + vary(35)) : 0
    const bloom = Math.round((finale ? 3520 : 2380 + size * 680) + vary(320))
    return {
      color,
      bloom,
      delay,
      x: (mirror ? 1 - x : x) + vary(0.055),
      y: y + vary(0.045),
      size: size + vary(0.055),
      density: Math.round(size * (160 + vary(44))),
      trail: (finale ? 0.52 : 0.34) + vary(0.14),
      drift: vary(0.08)
    }
  })
  const duration = Math.max(...bursts.map(({ delay, bloom }) => delay + ASCENT + bloom))
  return { bursts, duration, sequence, wind }
}
