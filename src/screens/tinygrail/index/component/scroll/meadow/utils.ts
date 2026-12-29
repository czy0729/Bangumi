/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 按景深和花色合并花田路径
 */
import { scatter } from '../utils'

const TONES = ['#709cd6', '#c8eaff', '#92c2f1', '#99abdc', '#a4d6df']
const BLOOM = 'q-5 -4 -2 -5t3 2q4 -5 5 -1t-4 4q-2 5 -5 1Z'

function field(seed: number, near: boolean) {
  return TONES.map((color, index) => {
    const points = scatter(near ? 30 : 59, 464, near ? 58 : 32, seed + 7919 * (index + 1))
    const d = points
      .map(([x, dy], i) => {
        const y = (near ? 31 : 10) + dy + Math.round(4 * Math.sin(x / 36 + index))
        const mark = near && i % 3 ? BLOOM : near ? 'q4 -2 9 0q-4 2 -9 0Z' : 'h1'
        return `M${x} ${y}${mark}`
      })
      .join('')
    return { color, d }
  })
}

export function meadow(seed: number) {
  const dust = scatter(92, 432, 212, seed)
    .map(([x, y]) => `M${x} ${y}h.2`)
    .join('')
  const flowers = scatter(8, 22, 21, seed + 523).map(([dx, dy], i) => {
    const lane = i % 4
    const x = 18 + lane * 32 + dx
    return {
      x: i < 4 ? x : 464 - x,
      y: 76 - lane * 10 + dy,
      size: 1.06 - lane * 0.18 + dy / 80,
      angle: dx * 5,
      color: ['#80b3eb', '#9dcefa', '#759fdc'][i % 3]
    }
  })
  const glints = scatter(11, 432, 70, seed + 2167).map(([x, y], i) => ({
    x,
    y: y + 257,
    r: 3 + (i % 7) + y / 14
  }))
  const petals = scatter(3, 100, 100, seed + 1369).map(([dx, dy], i) => ({
    phase: (i + 0.2 + dx / 175) / 3,
    duration: 13500 + dy * 71,
    d: scatter(4, 432, 169, seed + 4363 * (i + 1))
      .map(
        ([x, y], j) =>
          `M${x} ${y + 42}${j % 3 ? 'q2 -6 7 -5q-2 6 -7 5' : 'q1 -9 12 -13q0 13 -12 13'}`
      )
      .join('')
  }))
  return {
    far: field(seed, false),
    near: field(seed + 3331, true),
    dust,
    flowers,
    petals,
    glints,
    sun: 334 + (seed % 46)
  }
}
