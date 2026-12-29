/*
 * @Author: czy0729
 * @Date: 2026-12-29 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 金沙波面
 */
import { KEYS } from './ds'

import type { Point } from './types'

const TAU = Math.PI * 2
const FAR_PHASES = 8
const NEAR_PHASES = 12
const NEAR = 87

function grain(x: number, y: number) {
  'worklet'
  return `M${x.toFixed(1)} ${y.toFixed(1)}h0.1`
}

function group(points: Point[]) {
  return { points, path: points.map(point => point.path).join('') }
}

function makeSand() {
  let seed = 137
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }

  function layers(size: number, far: boolean) {
    return Array.from({ length: size }, (_, index) => ({
      phase: (index * TAU) / size,
      far,
      dust: [] as Point[],
      gold: [] as Point[],
      spark: [] as Point[]
    }))
  }
  const distant = layers(FAR_PHASES, true)
  const foreground = layers(NEAR_PHASES, false)

  let count = 0
  for (let i = 0; i < 12000 && count < 1600; i++) {
    const t = random()
    const z = t / (2.35 - 1.35 * t)
    // 近景中心在左下，往右上收束。
    const center = 78 - 168 * z
    const u = random() * 428 - 214
    const x = u + (center - u) * (1 - (u / 214) ** 2) * 0.34
    const rise = 1 - Math.exp(-((x / 108) ** 2))
    const horizon = -8 - (x < 0 ? 10 : 16) * rise
    const baseline = horizon + (NEAR - horizon) * z
    // 沿斜向沙脊聚散，远脊窄、近脊宽，脊线自身缓慢弯曲。
    const bend = x / 112 - z * 3.7
    const ridge =
      0.64 * Math.sin(x / 51 + z * 7.8 + 0.62 * Math.sin(bend)) +
      0.35 * Math.sin(x / 24 - z * 10.4 + 0.78 * Math.sin(x / 72 + z * 4.3)) +
      0.15 * Math.sin(x / 12 + z * 13.5)
    const density = 0.46 + 0.54 * (0.5 + 0.5 * ridge) ** 1.15
    if (random() > density) continue

    const lift = (1.2 + 5.8 * z) * ridge
    const haze = Math.max(0, 1 - z / 0.55) ** 2
    const y = baseline - lift + haze * (random() + random() - 1.2) * 54
    const point = { x, y, path: grain(x, y) }

    // 远近层在坡面交错，波峰沿同一斜向穿过。
    const far = y - horizon < 12 + random() * 52
    const bands = far ? distant : foreground
    const phase = (x + 92) / 50 + (NEAR - y) / 57 + 0.32 * ridge
    const index = Math.floor((phase / TAU) * bands.length + random() * 0.35)
    const band = bands[((index % bands.length) + bands.length) % bands.length]
    const light =
      0.42 + 0.26 * ridge + z * 0.18 + 0.1 * Math.sin(x / 34 + z * 5.2) + (random() - 0.5) * 0.38
    if (light > 0.88) band.spark.push(point)
    else if (light > 0.66) band.gold.push(point)
    else band.dust.push(point)
    count += 1
  }

  return [...distant, ...foreground].map(({ phase, far, dust, gold, spark }) => ({
    phase,
    far,
    dust: group(dust),
    gold: group(gold),
    spark: group(spark)
  }))
}

export const DUNES = makeSand()

export const BLEED = 16
const SEED = Math.random() * TAU
// 持仓上沿在金沙坐标 y=76，波峰上移约 6 点。
const CONTACTS = DUNES.filter(
  dune => !dune.far && dune.phase > 0.84 && dune.phase < TAU - 0.94
).flatMap(dune =>
  KEYS.flatMap(key =>
    dune[key].points
      .filter(({ x, y }) => Math.abs(x) < 126 && Math.abs(y - 82) < 1.5)
      .map(({ x }) => ({ x, phase: dune.phase }))
  )
)

function crest(time: number) {
  'worklet'
  return (
    (time / 23) * TAU +
    0.27 * (Math.sin(time * 0.097 + SEED) - Math.sin(SEED)) +
    0.07 * Math.sin(time * 0.19)
  )
}

function gust(round: number) {
  'worklet'
  const n = Math.sin(SEED + round * 73.47) * 43758.5453
  const r = n - Math.floor(n)
  const contact = CONTACTS[Math.floor(r * CONTACTS.length)] ?? { x: 0, phase: Math.PI }
  return { x: contact.x, phase: round * TAU + contact.phase, strength: 0.65 + ((r * 7) % 1) * 0.35 }
}

export function waveAt(time: number) {
  'worklet'
  const angle = crest(time)
  const wind = gust(Math.floor(angle / TAU))
  const delta = angle - wind.phase
  const pulse = Math.max(0, 1 - (delta / 0.84) ** 2) ** 2 * wind.strength
  return { angle, delta, pulse, wind, time }
}

export function motion(state: ReturnType<typeof waveAt>, phase: number, far: boolean) {
  'worklet'
  const { angle, time, pulse, wind } = state
  const orbit = (time / 96) * TAU
  const drift2 = Math.sin(time * 0.029 + 1.3)
  const travel = angle - phase
  const ripple = far ? 0 : pulse * Math.max(0, Math.cos(phase - wind.phase)) ** 6
  const breath = -Math.cos(orbit * 6)
  const swell =
    Math.cos(travel) +
    (0.1 + 0.03 * drift2) * Math.cos(2 * travel + 0.62 * Math.sin(orbit * 2) + drift2)
  const height = swell * (1 + 0.035 * breath + 0.022 * drift2)
  const depth = far ? 0.18 : 1
  return {
    opacity: far
      ? 0.58 + 0.08 * swell + 0.025 * breath
      : 0.63 + 0.18 * swell + 0.055 * breath + 0.05 * ripple,
    x: 1.4 * depth * Math.sin(travel + 0.55),
    y: -(far ? 4.8 : 5.2) * depth * height - 1.1 * ripple
  }
}
