/*
 * @Author: czy0729
 * @Date: 2026-12-30 00:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 02:00:00
 *
 * 海岬地貌、烟柱与斜射光投影
 */

export const SUN_X = 38
export const SUN_Y = 125
const PAD_X = 262
const PAD_Y = 320
const STEP = 4

function orbit(h: number) {
  'worklet'
  return PAD_X + h * (0.028 + h * 0.00021)
}

const VAPOR = Array.from({ length: 90 }, (_, i) => {
  const h = i * STEP
  const scale = 0.55 + 1.9 * Math.exp(-h / 68)
  const curl = Math.sin(i * 0.53) + 0.57 * Math.sin(i * 1.74) + 0.31 * Math.sin(i * 3.7)
  return {
    x: orbit(h),
    curl: scale * curl,
    width: scale * (1.6 + 0.4 * Math.cos(i * 2.2) + 0.28 * Math.sin(i * 0.83)),
    edge: 0.4 + 0.38 * Math.sin(i * 2.75)
  }
})

export function trail(height: number, phase: number) {
  'worklet'
  const x = orbit(height)
  const y = PAD_Y - height
  const tip = `${x.toFixed(1)} ${y.toFixed(1)}`
  let left = ''
  let right = ''
  let rim = ''
  for (let i = 0; i * STEP < height; i += 1) {
    const p = VAPOR[i]
    const h = i * STEP
    const age = Math.min(1, (height - h) / 32)
    const drift = age * Math.sin(i * 0.19 + phase) * Math.min(2, h / 14)
    const cx = p.x + p.curl * age + drift
    const w = 0.45 + age * p.width
    const row = ` ${PAD_Y - h}`
    left = `L${(cx - w).toFixed(1)}${row}${left}`
    right += `L${(cx + w).toFixed(1)}${row}`
    rim += `L${(cx + w * p.edge).toFixed(1)}${row}`
  }

  // 烟柱两端沿日光方向投到画外，背光边与烟柱共用采样点。
  const slope = (y - SUN_Y) / (x - SUN_X)
  const top = y + (432 - x) * slope
  const bottom = PAD_Y + ((432 - PAD_X) * (PAD_Y - SUN_Y)) / (PAD_X - SUN_X)
  const spread = Math.min(34, height / 4)
  const normal = spread / (1 + slope * slope)
  return {
    x,
    y,
    smoke: `M${tip}${left}${right}Z`,
    light: `M${tip}${left}${rim}Z`,
    cast: `M432 ${bottom}${right}L${tip}V${y - spread}L432 ${top - spread}Z`,
    shade: { x1: x + normal * slope, y1: y - normal, x2: x - 46 * slope, y2: y + 46 }
  }
}

function landscape() {
  let seed = 389
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const n = (v: number) => v.toFixed(1)
  const point = (x: number, y: number) => `${n(x)} ${n(y)}`
  let clouds = ''
  let edges = ''
  let haze = ''
  const sea = ['', '', '']
  let foam = ''
  let fields = ''
  let roofs = ''
  let lanes = ''
  let lights = ''
  for (let i = 0; i < 125; i += 1) {
    const x = rand() * 458 - 20
    const bank = i < 54
    const y = bank ? 120 + (x - 220) ** 2 / 4100 : 50 + 26 * Math.sin(x / 83) + rand() * 33
    const w = bank ? 8 + rand() * 27 : 2 + rand() ** 3 * 41
    const h = w * (0.09 + rand() * 0.22)
    let d = `M${point(x, y)}`
    for (let j = 1; j <= 6; j += 1) {
      const k = Math.sin((j * Math.PI) / 6) * (0.36 + rand() * 0.64)
      d += `Q${point(x + (w * (j - 0.6)) / 6, y - h * (k + rand() * 0.6))} ${point(
        x + (w * j) / 6,
        y - h * k
      )}`
    }
    if (rand() < 0.3) edges += d
    for (let j = 5; j > 0; j -= 1) d += `L${point(x + (w * j) / 6, y + h * rand() * 0.32)}`
    d += 'Z'
    if (bank || rand() < 0.52) clouds += d
    else haze += d
  }

  // 沿岬角纵深布置海湾、浅滩与田块。
  const coast = [
    [141, 353],
    [149, 391],
    [154, 317],
    [165, 201],
    [174, 231],
    [181, 156],
    [194, 205],
    [201, 166],
    [218, 129],
    [233, 144],
    [244, 174],
    [253, 169],
    [269, 229],
    [281, 247],
    [285, 282],
    [302, 300],
    [311, 331],
    [319, 310],
    [332, 288],
    [340, 220],
    [353, 165],
    [372, 200],
    [400, 298]
  ]
  let shore = 'M-5 174Q180 137 353 141'
  for (let i = 1; i < coast.length; i += 1) {
    const [y, x] = coast[i]
    const [ay, ax] = coast[i - 1]
    for (let j = 1; j <= 8; j += 1) {
      const u = j / 8
      const px = ax + (x - ax) * u + rand() * 7 - 3.5
      const py = ay + (y - ay) * u + rand() * 1.4
      shore += `L${point(px, py)}`
      if (rand() < 0.42) foam += `M${point(px + rand() * 10, py)}l${point(rand() * 9, rand())}`
      const s = (py - 90) / 170
      const fx = rand() * (px - 38)
      if (py > 175) {
        fields += `M${point(fx, py)}l${point(17 * s, -4 * s)}l${point(8 * s, 3 * s)}l${point(
          -21 * s,
          5 * s
        )}Z`
      }
    }
  }
  shore += 'H-5Z'
  for (let i = 0; i < 165; i += 1) {
    const x = rand() ** 1.65 * 237
    const y = 127 + (x - 220) ** 2 / 4100 + rand() ** 1.5 * (28 - x * 0.06)
    const w = 0.4 + rand() ** 3 * 5
    sea[i % 3] += `M${point(x, y)}h${n(w)}`
    if (i % 13 === 0) sea[i % 3] += `M${point(x + w / 2, y - 1.2)}v2.4`
  }
  for (const [x, y, w] of [
    [55, 233, 60],
    [97, 192, 39],
    [148, 281, 48],
    [239, 308, 53],
    [85, 342, 64]
  ]) {
    for (let i = 0; i < 46; i += 1) {
      const dx = (rand() - 0.5) * w * 2
      const py = y - dx / 5 + Math.sin(dx / 11) * 4 + (rand() - 0.5) * 13
      const p = `M${point(x + dx, py)}`
      if (i % 4 === 0) lanes += `${p}l${point(5 + rand() * 10, -rand() * 3)}`
      else if (i % 3 === 0) lights += `${p}h.6`
      else roofs += `${p}l${point(rand() * 4, -rand())}l1 1-3 .7Z`
    }
  }
  return { clouds, edges, haze, sea, shore, foam, fields, roofs, lanes, lights }
}

export const LAND = landscape()
