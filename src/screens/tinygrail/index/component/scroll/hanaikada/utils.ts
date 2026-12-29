/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 岸樱、浮花与落瓣轨迹
 */
import { scatter } from '../utils'

const TAU = Math.PI * 2
const PINKS = ['#f29eb6', '#ffbfd0', '#ffd9e1', '#fff0f1', '#fffdf9']

function petal(x: number, y: number, length: number, angle: number, tilt: number) {
  'worklet'
  const dx = length * Math.cos(angle)
  const dy = length * Math.sin(angle)
  function point(u: number, v: number) {
    return `${Math.round((x + dx * u - dy * v) * 10) / 10} ${
      Math.round((y + (dy * u + dx * v) * tilt) * 10) / 10
    }`
  }
  const root = point(0, 0)
  const tip = point(0.85, 0.02)
  return {
    face: `M${root}C${point(0.2, -0.29)} ${point(0.77, -0.57)} ${point(1, -0.17)}L${tip}L${point(
      1.04,
      0.14
    )}C${point(0.86, 0.52)} ${point(0.31, 0.4)} ${root}Z`,
    fold: `M${root}Q${point(0.51, -0.12)} ${tip}Q${point(0.36, 0.29)} ${root}Z`
  }
}

function flowers() {
  const clusters = [
    [20, 110, 17, 11],
    [47, 89, 23, 13],
    [83, 67, 21, 15],
    [56, 44, 23, 10],
    [119, 41, 30, 18],
    [135, 69, 12, 10],
    [166, 22, 27, 17],
    [211, 6, 26, 13],
    [254, 20, 31, 17],
    [285, 52, 23, 13],
    [310, 10, 32, 24],
    [348, 42, 23, 14],
    [388, 13, 37, 29],
    [424, 47, 21, 34],
    [395, 86, 17, 13],
    [420, 110, 16, 15]
  ]
  const faces = PINKS.map(() => '')
  let hearts = ''
  let veins = ''
  clusters.forEach(([cx, cy, width, height], index) => {
    scatter(10, 100, 100, 3977 + index * 953).forEach(([a, b], i) => {
      const x = Math.round(cx + (a / 50 - 1) * width)
      const y = Math.round(cy + (b / 50 - 1) * height)
      const size = 4 + (a % 5) + (i > 6 ? 3 : 0)
      const tone = (i + index) % 4
      for (let j = 0; j < 5; j++) {
        const angle = (j * TAU) / 5 + a
        const { face, fold } = petal(x, y, size, angle, 0.72 + (b % 4) / 10)
        faces[tone + (Math.sin(angle) < 0 ? 1 : 0)] += face
        if (size >= 8) veins += fold
      }
      if (size >= 8) hearts += `M${x} ${y}h.1`
    })
  })
  return { faces: faces.map((d, i) => ({ d, fill: PINKS[i] })), hearts, veins }
}

function raft(layer: number) {
  const faces = PINKS.map(() => '')
  let folds = ''
  let row = 0
  for (let y = 222; y < 424; row++) {
    const size = 11 + (y - 222) * 0.075
    const step = size * 0.61
    const points = scatter(Math.ceil(466 / step), 100, 100, 18919 + layer * 9781 + row * 1171)
    points.forEach(([u, v], i) => {
      if ((row + i) % 3 !== layer) return
      const cx = -15 + (i + u / 100) * step
      const cy = y + size * (v - 50) * 0.003
      const channel = 154 - (cy - 220) * 0.69 - 43 * Math.sin((cy - 220) / 28)
      const width = 27 + 12 * Math.sin(cy / 19) + (cy - 220) * 0.08
      if (Math.abs(cx - channel) < width + (u - 50) * 0.35 && v > 6) return
      if (cx > 316 && cy < 228 + (cx - 316) * 0.18) return
      const length = size * (0.84 + (u % 19) * 0.02)
      const angle = v * 1.71
      const tilt = 0.45 + (u % 9) * 0.026
      const x = cx - Math.cos(angle) * length * 0.5
      const py = cy - Math.sin(angle) * length * tilt * 0.5
      const { face, fold } = petal(x, py, length, angle, tilt)
      const light = Math.sin(cx / 43 + cy / 14) + Math.cos(cy / 9 - cx / 29)
      const tone = Math.round(1.9 + light * 0.65 + ((v % 11) - 5) * 0.31)
      faces[Math.max(0, Math.min(4, tone))] += face
      if (u % 4 === 0 && size > 16) folds += fold
    })
    y += size * 0.3
  }
  return { faces: faces.map((d, i) => ({ d, fill: PINKS[i] })), folds }
}

function bank() {
  const moss = ['#465f4c', '#71935b', '#acc968', '#e7eaa3', '#ffdae5', '#fff9ed']
  const paths = moss.map(() => '')
  scatter(390, 133, 100, 28439).forEach(([u, v], i) => {
    const x = 302 + u
    const crest = 231 - Math.sqrt(u) * 3.7 + 2 * Math.sin(u / 9)
    const edge = 231 + Math.sqrt(u) * 1.8 + 1.6 * Math.sin(u / 7)
    const y = Math.round(crest + ((edge - crest) * v) / 100)
    const sun = Math.sin(x / 11 + y / 4) + Math.cos(x / 6 - y / 7)
    const tone = Math.max(0, Math.min(3, Math.round(1.4 + sun - v / 130)))
    if (i % 5 === 0) {
      paths[4 + (i % 2)] += petal(x, y, 3 + (u % 4), -v, 0.58).face
    } else {
      const h = 2 + (u % 5)
      paths[tone] += `M${x} ${y}q1 -${h} ${h + 3} -${h}l-4 3 6 -1Z`
    }
  })
  return paths.map((d, i) => ({ d, fill: moss[i] }))
}

export function landscape() {
  return { crown: flowers(), rafts: [0, 1, 2].map(raft), grass: bank() }
}

// 起点、落水点、瓣长、周期与初相位
const FALLS = [
  [47, 90, 48, 269, 12, 11200, 0.63],
  [136, 68, 103, 249, 9, 12300, 0.29],
  [347, 42, 292, 264, 11, 10900, 0.46],
  [394, 86, 334, 299, 14, 12700, 0.12],
  [420, 108, 382, 266, 10, 9600, 0.74],
  [285, 52, 302, 326, 15, 11500, 0.9],
  [85, 66, 68, 314, 15, 15800, 0.52]
]

export function fallingAt(time: number) {
  'worklet'
  let faces = ''
  let folds = ''
  let ripples = ''
  for (let i = 0; i < FALLS.length; i++) {
    const [sx, sy, ex, ey, size, duration, phase] = FALLS[i]
    const t = (time / duration + phase) % 1
    const fall = Math.min(1, t / 0.74)
    const water = Math.max(0, (t - 0.74) / 0.26)
    const wave = fall * TAU * (2 + (i % 3) * 0.5) + i
    const sway = Math.sin(fall * Math.PI)
    const x = sx + (ex - sx) * fall + 21 * sway * Math.sin(wave) - water * 14
    const y = sy + (ey - sy) * fall + 7 * sway * Math.cos(wave) + 1.8 * Math.sin(water * TAU)
    const angle = i + fall * TAU + 1.6 * sway * Math.cos(wave) + water * 0.46
    const tilt = 0.44 + sway * (0.17 + 0.38 * Math.sin(wave * 2))
    const scale = Math.min(1, t * 18, (1 - t) * 12)
    const { face, fold } = petal(x, y, size * scale, angle, tilt)
    faces += face
    folds += fold
    if (water > 0 && water < 0.52) {
      const r = Math.round(4 + water * 40)
      const h = Math.round(40 * Math.sin((water * Math.PI) / 0.52)) / 10
      ripples += `M${ex - r} ${ey}q${r} ${h} ${2 * r} 0q-${r} ${h * 2} -${2 * r} 0Z`
    }
  }
  return { faces, folds, ripples: ripples || 'M0 0' }
}
