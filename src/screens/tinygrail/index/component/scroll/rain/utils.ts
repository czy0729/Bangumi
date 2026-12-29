/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:50:00
 *
 * 分层雨丝、灯影和水纹
 */
const SEED = Math.random() * 10000

function noise(key: number) {
  'worklet'
  const n = Math.sin(key * 12.9898 + SEED) * 43758.5453
  return n - Math.floor(n)
}

function round(n: number) {
  'worklet'
  return Math.round(n * 10) / 10
}

export function windAt(time: number) {
  'worklet'
  const a = time / 4200 + SEED
  const b = time / 1830 + SEED * 2
  const c = time / 790 + SEED * 3
  return {
    offset: 75 * Math.sin(a) + 16 * Math.sin(b) + 3 * Math.sin(c),
    slope: 0.15 * Math.cos(a) + 0.073 * Math.cos(b) + 0.032 * Math.cos(c)
  }
}

export function rainSheet(tile: number, near: boolean, side: number = 0) {
  const count = side ? 2 : near ? 14 : 32
  let d = ''
  for (let i = 0; i < count; i++) {
    const key = i + (near ? 100 : 0) + side * 40
    const x = side ? 3 + noise(key) * 6 : noise(key) * 640
    const y = 1 + noise(key + 200) * (tile - 12)
    const length = (near ? 7 : 3) + noise(key + 600) * 3
    for (let row = 0; row < (side ? 10 : 4); row++) {
      d += `M${round(x)} ${round(y + row * tile)}v${round(length)}`
    }
  }
  return d
}

export function rainShift(time: number, tile: number, near: boolean) {
  'worklet'
  const { offset, slope } = windAt(time)
  const y = (time * (near ? 0.153 : 0.089)) % tile
  const skew = slope * 0.72
  // 雨幕循环时补偿倾斜产生的水平位移。
  const x = offset * (near ? 0.7 : 0.46) + (y - tile) * skew
  return { x, y, skew: Math.atan(skew) }
}

export function clouds(near: boolean) {
  let d = ''
  for (let i = 0; i < 5; i++) {
    const phase = SEED + i * 4.3 + (near ? 2 : 0)
    const x = round(i * 147 - 186 + 12 * Math.sin(phase))
    const y = round(52 + 20 * Math.sin(phase))
    const crest = round(13 + 7 * Math.sin(phase))
    d += `M${x} ${y}q23 -10 49 -9q27 -${crest} 66 -11q34 -12 68 1l45 5q-53 11 -102 9q-62 14 -126 5Z`
  }
  return d
}

const WINDOWS = [
  'M19 257h5',
  'M64 260h6',
  'M80 282h4',
  'M151 278h5',
  'M288 273h4',
  'M357 249h6',
  'M372 271h3',
  'M403 251h3',
  'M410 243h3'
]

export function litWindows(time: number) {
  'worklet'
  let d = ''
  for (let i = 0; i < WINDOWS.length; i++) {
    const period = 7200 + noise(i + 900) * 12200
    const slot = Math.floor(time / period + noise(i + 910))
    if (noise(i * 37 + slot * 101) > 0.43) d += WINDOWS[i]
  }
  return d || 'M0 0'
}

export function reflection(x: number, depth: number) {
  let d = ''
  for (let i = 0; i < depth; i++) {
    const width = (2 + 9 * noise(x + i)) * (0.65 + i / 16)
    const dx = Math.sin(x + i * 2.4 + SEED) * (1 + i * 0.39)
    const y = 3 + noise(x) * 5 + i * 1.6 + i * i * 0.12
    d += `M${round(x + dx - width / 2)} ${round(y)}h${round(width)}`
  }
  return d
}

export function current() {
  let d = ''
  for (let i = 0; i < 28; i++) {
    const x = noise(i + 840) * 432
    const y = 6 + 90 * noise(i + 770) ** 2
    d += `M${round(x)} ${round(y)}h${round(8 + 6 * Math.sin(SEED + i * 7.3))}`
  }
  return d
}

export function ripples(time: number, start: number) {
  'worklet'
  let d = ''
  for (let i = 0; i < 9; i++) {
    const group = Math.floor(i / 3)
    const key = start + group * 13
    const p = (time - group * (142 + noise(key) * 43) - (i % 3) * 150) / 1060
    if (p <= 0 || p >= 1) continue
    const x = (group === 0 ? 69 : group === 1 ? 355 : 161) + (noise(key + 1) - 0.5) * 50
    const y = 14 + 17 * noise(key + 2)
    const r = 3 + (30 + noise(key + 3) * 10) * (1 - (1 - p) ** 2)
    const h = r * 0.155
    d += `M${x - r} ${y}a${r} ${h} 0 1 0 ${2 * r} 0a${r} ${h} 0 1 0 ${-2 * r} 0`
  }
  return d
}

export function splashPath(time: number, index: number) {
  'worklet'
  const period = (index < 4 ? 2350 : 3450) + 1150 * noise(index + 70)
  const local = time + period * noise(index + 80)
  const key = Math.floor(local / period) * 31 + index
  const age = (local % period) - 200 - noise(key) * 0.52 * period
  if (age < -150 || age >= 320) return ''
  const offset = (noise(key + 120) - 0.5) * (index < 4 ? 22 : 6)
  if (age < 0) {
    const slope = windAt(time).slope
    const dx = index < 4 ? slope : (index % 2 ? -0.5 : 0.5) + slope * 0.4
    return `M${offset + age * dx * 0.16} ${32 + age * 0.16}l${-6 * dx} -6`
  }
  const t = age / 320
  const x = (4 + 3 * noise(key + 20)) * t
  const y = (10 + 5 * noise(key + 40)) * t * (1 - t)
  return `M${offset - x} ${32 - y}l-0.6 -0.5M${offset + x * 0.64} ${32 - y * 1.36}l0.4 -0.7M${
    offset - x * 0.6
  } 32h${x}`
}
