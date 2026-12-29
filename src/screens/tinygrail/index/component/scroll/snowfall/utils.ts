/*
 * @Author: czy0729
 * @Date: 2026-12-29 20:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 20:00:00
 *
 * 飘雪、局部积雪与消融
 */
export const INTERVAL = 14000
export const MAX_DEPTH = 11
export const WIDTH = 360
export const BANK_HEIGHT = 80
export const SHAKE_DURATION = 830
const SAMPLES = 24
const LIGHT = 6
export const FLAKES = Array.from({ length: LIGHT + 10 }, (_, index) => index)

function random(seed: number) {
  'worklet'
  const n = Math.sin(seed * 12.9898) * 43758.5453
  return n - Math.floor(n)
}

function snowfall(seed: number, round: number, index: number) {
  'worklet'
  const key = seed + round * 151 + index * 8
  const burst = index >= LIGHT
  const delay = burst ? random(key) * 4100 : ((index + random(key) * 0.85) * INTERVAL) / LIGHT
  const start = round * INTERVAL + delay
  const size = 2.4 + random(key + 1) * (burst ? 3.4 : 2.3)
  const duration = 11400 - 800 * size + random(key + 2) * 1300
  return {
    start,
    duration,
    landing: start + duration,
    size,
    x: 0.035 + random(key + 3) * 0.93,
    drift: (random(key + 4) - 0.5) * 76,
    phase: random(key + 5) * Math.PI * 2,
    melt: 26000 + random(key + 6) * 52000,
    spread: 2.6 + random(key + 7) * 2.1
  }
}

type Fall = ReturnType<typeof snowfall>

export function forecast(seed: number, round: number) {
  'worklet'
  const events: Fall[] = []
  const falling = FLAKES.map((): Fall[] => [])
  // 最迟落地加消融不超过 8 轮，空中的雪花最多跨一轮。
  for (let i = round; i >= Math.max(0, round - 7); i--) {
    const block = Math.floor(i / 6)
    const burst = i % 6 === 1 + Math.floor(random(seed + block * 971) * 4)
    const count = burst ? FLAKES.length : LIGHT
    for (let index = 0; index < count; index++) {
      const event = snowfall(seed, i, index)
      if (event.landing + event.melt <= round * INTERVAL) continue
      events.push(event)
      if (event.landing > round * INTERVAL) falling[index].push(event)
    }
  }
  return { events, falling }
}

export function shakeSnow(time: number, events: Fall[], retained: Record<number, number>) {
  'worklet'
  const next: Record<number, number> = {}
  for (const event of events) {
    const age = time - event.landing
    if (age <= 0 || age >= event.melt) continue
    const fraction = 0.3 + 0.45 * random(time + event.landing)
    next[event.landing] = (retained[event.landing] ?? 1) * fraction
  }
  return next
}

export function snowDepth(time: number, events: Fall[], retained: Record<number, number>) {
  'worklet'
  const depths = new Array<number>(SAMPLES + 1).fill(0)
  for (const event of events) {
    const age = time - event.landing
    if (age <= 0 || age >= event.melt) continue
    const rise = Math.min(1, age / 3200)
    const thaw = Math.max(0, (age / event.melt - 0.3) / 0.7)
    const settled = rise * rise * (3 - 2 * rise)
    const remaining = 1 - thaw * thaw * (3 - 2 * thaw)
    const amount = event.size * 0.48 * settled * remaining * (retained[event.landing] ?? 1)
    const center = event.x * SAMPLES
    const end = Math.min(SAMPLES - 1, center + event.spread)
    for (let i = Math.max(1, Math.ceil(center - event.spread)); i <= end; i++) {
      const distance = (i - center) / event.spread
      depths[i] += amount * (1 - distance * distance) ** 2
    }
  }
  for (let i = 1; i < SAMPLES; i++) {
    depths[i] = MAX_DEPTH * (1 - Math.exp(-depths[i] / MAX_DEPTH))
  }
  return depths
}

export function surfaceHeight(depths: number[], x: number) {
  'worklet'
  const cursor = x * SAMPLES
  const i = Math.round(cursor)
  const t = cursor - i + 0.5
  return (
    depths[i] +
    0.5 * (1 - t) ** 2 * ((depths[i - 1] || 0) - depths[i]) +
    0.5 * t * t * ((depths[i + 1] || 0) - depths[i])
  )
}

export function crumbPath(elapsed: number, before: number[], after: number[]) {
  'worklet'
  let d = ''
  for (let i = 1; i < SAMPLES; i++) {
    const loss = before[i] - after[i]
    if (loss < 0.12) continue
    const t = (elapsed - ((i * 47) % 130)) / (480 + ((i * 61) % 220))
    if (t < 0 || t >= 1) continue
    const x = Math.round((i * WIDTH) / SAMPLES + (i % 2 ? 1 : -1) * (5 + (i % 9)) * t)
    const y = Math.round(MAX_DEPTH - before[i] * (1 - t) + 56 * t * t - 5 * Math.sin(Math.PI * t))
    const r = Math.round(Math.min(4, 0.8 + loss) * Math.min(1, (1 - t) * 3) * 2) / 2
    if (!r) continue
    d += `M${x - r} ${y}q${r} ${-2 * r} ${2 * r} 0q${-r} ${2 * r} ${-2 * r} 0Z`
    d += `M${x + 4} ${y - 3 - Math.round(8 * t)}q0 ${-r} ${r} 0q0 ${r} ${-r} 0Z`
  }
  return d || 'M0 0'
}

export function snowPath(depths: number[]) {
  'worklet'
  const step = WIDTH / SAMPLES
  let d = `M0 ${MAX_DEPTH}`
  for (let i = 0; i < SAMPLES; i++) {
    const y = MAX_DEPTH - depths[i]
    const end = MAX_DEPTH - (depths[i] + depths[i + 1]) / 2
    d += `Q${i * step} ${y.toFixed(2)} ${(i + 0.5) * step} ${end.toFixed(2)}`
  }
  d += `Q${WIDTH} ${MAX_DEPTH} ${WIDTH} ${MAX_DEPTH}`
  for (let i = SAMPLES; i > 0; i--) {
    const y = MAX_DEPTH + depths[i] * 0.5
    const end = MAX_DEPTH + (depths[i] + depths[i - 1]) * 0.25
    d += `Q${i * step} ${y.toFixed(2)} ${(i - 0.5) * step} ${end.toFixed(2)}`
  }
  return `${d}Q0 ${MAX_DEPTH} 0 ${MAX_DEPTH}Z`
}
