/*
 * @Author: czy0729
 * @Date: 2026-12-30 03:16:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:16:00
 *
 * 放课之后的风、帘褶与鱼群轨迹
 */
export function ease(t: number) {
  'worklet'
  const x = Math.max(0, Math.min(1, t))
  return x * x * (3 - 2 * x)
}

export function breeze(now: number, release: number, pull: number) {
  'worklet'
  const time = now / 1000
  const elapsed = release < 0 ? 0 : Math.max(0, (now - release) / 1000)
  const sea = ease((elapsed - 0.12) / 0.98) * ease((6.8 - elapsed) / 2.2)
  const gust = release < 0 ? 0 : (0.24 + 0.76 * ease(elapsed / 0.8)) * ease((6.4 - elapsed) / 2.6)
  const lift = Math.max(0.24 * pull, gust)
  return { time, elapsed, sea, lift }
}

export function curtain(time: number, lift: number, side: number) {
  'worklet'
  const sway = Math.sin(time * 1.3 + side) * 6 + Math.sin(time * 2.7) * 2
  const wave = 6 * Math.sin(time * 1.6 + side * 2) + 10 * lift * Math.cos(time * 3)
  const x = (side ? 142 : 96) + sway - (side ? 106 : 74) * lift
  const y = (side ? 257 : 236) - 108 * lift + wave
  const top = side ? 110 : 52
  const mid = x * 0.66 + wave - lift * 40
  const hem = `Q${x - 16} ${y - 4} ${x - 32} ${y + 6}T${x - 69} ${y + 9}Q${x - 83} ${y - 3} -12 ${
    y + 14
  }`
  const edge = `M${top} -8 C${top - 4} 86 ${mid} ${y - 62} ${x} ${y}`
  return {
    cloth: `${edge}${hem}H-16V-8Z`,
    folds:
      `M${top - 14} -8Q${mid - 18} ${y * 0.65} ${x - 28} ${y + 2}C${mid - 60} ${y - 56} ${
        top - 17
      } 62 ${top - 23} -8Z` +
      `M${top - 46} -8Q${mid - 48} ${y - 20} ${x - 63} ${y + 8}Q${mid - 78} ${y - 28} ${
        top - 49
      } -8Z`,
    trim: `${edge}${hem}`
  }
}

const SHOAL = [
  [0, 0, 1.1],
  [30, -14, 0.62],
  [38, 10, 0.74],
  [59, -3, 1.32],
  [74, 21, 0.54],
  [81, -24, 0.5],
  [102, -15, 0.74],
  [110, 6, 0.88],
  [129, 18, 0.44],
  [155, -7, 0.56]
]

export function fish(time: number, elapsed: number, sea: number) {
  'worklet'
  const hint = (time % 21) / 21
  const passing = sea > 0
  if (!passing && hint < 0.72) return 'M0 0'
  const progress = passing ? (elapsed - 0.25) / 6 : (hint - 0.72) / 0.28
  const head = passing ? 476 - progress * 670 : 353 - progress * 143
  let path = ''
  for (let i = 0; i < (passing ? SHOAL.length : 2); i++) {
    const [dx, dy, size] = SHOAL[i]
    const x = Math.round(head + dx)
    const y = Math.round(81 + dy + 9 * Math.sin(x / 66) + 3 * Math.sin(time * 2 + i))
    const r = passing ? size : size * 0.58
    const tail = Math.round(3 * r * Math.cos(time * 7 + i))
    path += `M${x} ${y}q${8 * r} ${-7 * r} ${17 * r} 0l${6 * r} ${tail - 4 * r}q${-2 * r} ${
      4 * r
    } 0 ${8 * r}l${-6 * r} ${-tail - 4 * r}q${-9 * r} ${6 * r} ${-17 * r} 0Z`
  }
  return path
}
