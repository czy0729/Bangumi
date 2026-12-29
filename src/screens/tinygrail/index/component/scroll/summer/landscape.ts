/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:55:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:55:00
 *
 * 河堤夜空与水面轨迹，时间单位为秒
 */
export function weather() {
  return {
    phase: Math.random() * Math.PI * 2,
    start: 0.14 + Math.random() * 0.16,
    period: 135 + Math.random() * 36,
    height: 143 + Math.random() * 14,
    wind: 1.7 + Math.random() * 1.2,
    current: 5 + Math.random() * 3,
    ripples: Array.from({ length: 42 }, () => ({
      x: Math.random() * 512,
      depth: Math.random(),
      length: 4 + Math.random() * 25,
      phase: Math.random() * Math.PI * 2
    })),
    stars: Array.from({ length: 10 }, () => ({
      x: 14 + Math.random() * 404,
      y: 9 + Math.random() * 115,
      r: 0.38 + Math.random() * 0.42,
      opacity: 0.18 + Math.random() * 0.32,
      period: 6 + Math.random() * 8,
      phase: Math.random() * Math.PI * 2
    })),
    windows: WINDOW_SPOTS.map(([x, y, width]) => ({
      x,
      y,
      width,
      period: 28 + Math.random() * 52,
      off: 0.9 + Math.random() * 1.5,
      offset: Math.random() * 100
    }))
  }
}

export type Sky = ReturnType<typeof weather>

const WINDOW_SPOTS = [
  [9, 231, 3],
  [21, 231, 2],
  [43, 234, 1],
  [65, 227, 3],
  [68, 227, 1],
  [74, 227, 2],
  [89, 227, 2],
  [98, 233, 4],
  [116, 234, 2],
  [314, 231, 2],
  [327, 223, 3],
  [340, 224, 2],
  [348, 233, 5],
  [361, 227, 2],
  [371, 231, 3],
  [388, 224, 4],
  [412, 227, 2]
] as const

export const CLOUDS = {
  near: 'M0 0q26 -4 48 -3q16 -6 34 -3q19 5 72 4q-64 7 -154 2Z',
  farA: 'M0 0q28 -3 39 -9q4 -10 21 -8q12 -20 34 -7q10 5 10 15q8 -4 17 4l38 4q-69 6 -159 1Z',
  farB: 'M0 0q20 -1 34 -6q9 -11 22 -7q22 -41 51 -11q9 7 9 16q12 -2 18 4l36 4q-64 6 -170 0Z'
} as const

export type Moon = {
  /** 月亮横坐标 */
  cx: number
  /** 月亮纵坐标 */
  cy: number
  /** 月亮可见度 */
  opacity: number
}

export function moonAt(t: number, sky: Sky, still: boolean): Moon {
  'worklet'
  const orbit = still ? 0 : t / sky.period + sky.start
  const p = still ? 0.735 : orbit % 1
  const altitude = sky.height + Math.sin(Math.floor(orbit) * 2.4 + sky.phase) * 4
  const angle = (p - 0.5) * 2.16
  return {
    cx: 216 + 262 * Math.sin(angle),
    cy: 221 - (altitude * (Math.cos(angle) - Math.cos(1.08))) / (1 - Math.cos(1.08)),
    opacity: Math.min(1, p * 12, (1 - p) * 12)
  }
}

export function currentAt(t: number, sky: Sky) {
  'worklet'
  let path = ''
  for (const wave of sky.ripples) {
    const { depth, phase } = wave
    const s = t * (1.3 + depth) + phase
    const x = ((wave.x + sky.current * (0.5 + depth * 1.8) * t + Math.sin(s) + 2) % 512) - 64
    const y = 245 + 98 * depth ** 1.6 + 1.2 * Math.sin(s * 0.6)
    const length = wave.length * (0.64 + 0.36 * Math.cos(s)) * (0.68 + depth)
    path += `M${x.toFixed(1)} ${y.toFixed(1)}h${length.toFixed(1)}`
  }
  return path
}

export function moonlightAt(t: number, cx: number, phase: number) {
  'worklet'
  let path = ''
  for (let i = 0; i < 18; i++) {
    const s = t * (2.3 + i * 0.06) + phase + i * 2.4
    const width = (5 + i * 0.7) * (0.62 + 0.38 * Math.sin(s))
    const x = cx + (3 + i * 0.86) * Math.cos(s * 0.63) - width / 2
    const y = 244 + i * (2 + i * 0.17) + 0.9 * Math.sin(s * 0.8)
    path += `M${x.toFixed(1)} ${y.toFixed(1)}h${width.toFixed(1)}`
  }
  return path
}

export function windowsAt(t: number, windows: Sky['windows'], still: boolean) {
  'worklet'
  let path = ''
  for (let i = 0; i < windows.length; i++) {
    const light = windows[i]
    if (!still) {
      const local = (t + light.offset) % light.period
      if (local < light.off) continue
    }
    path += `M${light.x} ${light.y}h${light.width}`
  }
  return path || 'M0 0'
}

export function reflectionsAt(t: number) {
  'worklet'
  let path = ''
  const segments = [
    [66, 245, 11],
    [70, 249, 6],
    [69, 254, 4],
    [63, 259, 13],
    [71, 265, 3],
    [326, 245, 14],
    [329, 249, 6],
    [327, 253, 6],
    [322, 259, 10],
    [328, 265, 9],
    [388, 246, 4],
    [386, 253, 8]
  ]
  for (let i = 0; i < segments.length; i++) {
    const [x, y, w] = segments[i]
    const shift = 0.8 * Math.sin(t * 1.6 + i * 1.9)
    const width = w * (0.82 + 0.18 * Math.cos(t * 1.3 + i * 2.1))
    path += `M${(x + shift).toFixed(1)} ${y}h${width.toFixed(1)}`
  }
  return path
}
