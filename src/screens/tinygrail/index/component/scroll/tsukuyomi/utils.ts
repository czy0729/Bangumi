/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 星点、远灯与水面碎光
 */
import { scatter } from '../utils'

const TONES = ['#ffad67', '#ffe8ae', '#fff7da', '#ffc084']

function lanterns(seed: number, near: boolean) {
  const count = near ? 6 : 8
  return scatter(count, 100, 100, seed).map(([dx, dy], i) => {
    const lane = Math.floor(i / 2)
    const side = i % 2 ? 1 : -1
    const inset = near ? 29 + (lane % 2) * 25 : 24 + lane * 27
    const x = side === 1 ? 432 - inset : inset
    const y = near ? 280 + lane * 29 : 237 + (lane % 3) * 13
    const size = (near ? 0.86 + lane * 0.12 : 0.4 + lane * 0.07) + dy / 450
    return {
      x: x + dx / 6 - 8,
      y: y + dy / 11,
      size,
      side,
      phase: (i + 0.14 + dx / 140) / count,
      period: 18000 + dx * 110 + (near ? 0 : 6000),
      brightness: 0.48 + (0.36 * ((i + seed) % 3)) / 2 + dy / 720,
      color: TONES[(i + seed + Math.floor(dx / 30)) % TONES.length],
      reflection: scatter(7, 6, 5, seed + 419 * (i + 1))
        .map(([a, b], row) => `M${a - 6} ${5 + row * 2.8}h${b + 7 - row * 0.7}`)
        .join('')
    }
  })
}

export function river(seed: number) {
  const stars = scatter(64, 432, 204, seed)
    .map(([x, y]) => `M${x} ${y}h.2`)
    .join('')
  const water = scatter(95, 432, 99, seed + 429)
    .map(([x, y], i) => `M${x} ${227 + y}h${2 + (i % 12)}`)
    .join('')
  const lights = TONES.map((color, i) => {
    const horizon = scatter(54, 432, 4, seed + 819 + i * 4253)
      .map(([x, y]) => `M${x} ${220 + y}v1`)
      .join('')
    const d = scatter(16 + ((seed + i) % 7), 432, 100, seed + 7927 * (i + 1))
      .map(([x, depth]) => {
        if (Math.abs(x - 216) < 68 && depth > 35) return ''
        return `M${x} ${225 + Math.round((depth * depth) / 380)}v${1 + Math.floor(depth / 32)}`
      })
      .join('')
    return { color, horizon, d }
  })
  return {
    stars,
    water,
    lights,
    far: lanterns(seed + 2897, false),
    near: lanterns(seed + 6181, true)
  }
}
