/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 远景花田、叶影和花盘笔触
 */
import { scatter } from '../utils'

export function field(seed: number) {
  const colors = ['#46705a', '#89a44d', '#c4812d', '#ffba34', '#ffdf51', '#fff49a', '#fffbd6']
  const paths = colors.map(() => '')
  scatter(920, 440, 150, seed).forEach(([u, v], i) => {
    const x = u - 4
    const depth = v / 150
    const y = Math.round(197 + depth * depth * 67 + 3 * Math.sin(u / 45 + depth))
    const size = 1 + (v % 3)
    paths[2 + (i % 5)] += `M${x} ${y}q${size} -3 ${size + 2} -1l-${size} 2Z`
  })
  scatter(215, 448, 80, seed + 2).forEach(([u, v], i) => {
    const x = u - 8
    const edge = Math.abs(x - 216) / 216
    const y = Math.round(212 + v + (1 - edge) * v * 0.9 + 6 * Math.sin(x / 17))
    const r = 2 + Math.floor(v / 14)
    paths[i % 2] += `M${x} ${y}l2 ${r * 4} -3 -${r * 2} -${r} -${r}Z`
    paths[3 + (i % 3)] += `M${
      x - r
    } ${y}l-1 -${r} ${r} 1 2 -3 ${r} 3 -1 ${r} 2 2 -${r} ${r} -${r} -2Z`
    paths[2] += `M${x} ${y}m-${r / 2} 0q0 -${r} ${r} -1q0 ${r + 1} -${r} 1Z`
  })
  scatter(250, 456, 130, seed + 1).forEach(([u, v], i) => {
    const x = u - 12
    const y = Math.round(388 - 0.49 * Math.abs(x - 216) + v + 10 * Math.sin(x / 22))
    const w = (i % 2 ? -1 : 1) * (5 + (v % 14))
    paths[i % 2] += `M${x} ${y}q${w} -2 ${w} -16q${-w} 3 ${-w} 16Z`
  })
  return [0, 1, 3, 4, 5, 6, 2].map(i => ({ d: paths[i], fill: colors[i] }))
}

export function petals(seed: number) {
  const colors = ['#d57223', '#f39a25', '#ffbd28', '#ffdb45', '#ffed81', '#fff6b3']
  const paths = colors.map(() => '')
  const count = 21
  const step = (2 * Math.PI) / count
  scatter(count * 2, 9, 7, seed).forEach(([length, curl], i) => {
    const front = i >= count
    const angle = step * (i + (front ? 0.5 : 0))
    const point = (offset: number, r: number) => {
      const a = angle + step * offset
      return `${Math.round(Math.cos(a) * r)} ${Math.round(Math.sin(a) * r)}`
    }
    const tip = 45 + length - (front ? 0 : 3)
    const bend = (curl - 3) / 8
    const light = Math.round(1 - Math.sin(angle + 0.5))
    const tone = light + (front ? 2 : 0)
    paths[tone] += `M${point(-0.55, 20)}Q${point(-0.85, 37)} ${point(bend, tip)}Q${point(
      0.65,
      39
    )} ${point(0.48, 21)}Z`
    if (front) {
      paths[tone + 1] += `M${point(-0.48, 33)}L${point(bend, tip)} ${point(-0.12, 38)}Z`
      paths[1] += `M${point(-0.3, 20)}L${point(0, 34)} ${point(0.22, 21)}Z`
    }
  })
  return paths.map((d, i) => ({ d, fill: colors[i] }))
}

export function seeds() {
  return scatter(75, 360, 18, 972)
    .map(([angle, radius]) => {
      const a = (angle * Math.PI) / 180
      return `M${Math.round(Math.cos(a) * (radius + 5))} ${Math.round(
        Math.sin(a) * (radius + 5)
      )}l1 -1`
    })
    .join('')
}
