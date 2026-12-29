/*
 * @Author: czy0729
 * @Date: 2026-12-29 14:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 14:00:00
 *
 * 星尘地平线分布与闪烁分组
 */
import type { StarGroup, StarRole } from './types'

type Def = {
  groups: number
  width: number
  base: number
  peak: number
  sharpMin: number
  sharpMax: number
  rateMin: number
  rateMax: number
}

const DEFS: Record<StarRole, Def> = {
  deepBlue: {
    groups: 1,
    width: 0.55,
    base: 0.12,
    peak: 0.82,
    sharpMin: 2.6,
    sharpMax: 5.2,
    rateMin: 0.65,
    rateMax: 1.45
  },
  deepViolet: {
    groups: 1,
    width: 0.58,
    base: 0.12,
    peak: 0.78,
    sharpMin: 2.6,
    sharpMax: 5,
    rateMin: 0.7,
    rateMax: 1.5
  },
  dustSilver: {
    groups: 1,
    width: 0.64,
    base: 0.2,
    peak: 0.62,
    sharpMin: 1.7,
    sharpMax: 3.1,
    rateMin: 0.55,
    rateMax: 1.3
  },
  dustGold: {
    groups: 1,
    width: 0.68,
    base: 0.22,
    peak: 0.64,
    sharpMin: 1.8,
    sharpMax: 3.2,
    rateMin: 0.5,
    rateMax: 1.25
  },
  brightWarm: {
    groups: 1,
    width: 0.92,
    base: 0.35,
    peak: 1,
    sharpMin: 2.5,
    sharpMax: 5.5,
    rateMin: 0.85,
    rateMax: 1.8
  },
  brightCool: {
    groups: 1,
    width: 0.88,
    base: 0.3,
    peak: 0.9,
    sharpMin: 2.5,
    sharpMax: 5,
    rateMin: 0.8,
    rateMax: 1.65
  }
}

function dot(x: number, y: number) {
  return `M${x.toFixed(1)} ${y.toFixed(1)}h0.08`
}

function horizon(x: number) {
  const rise = 1 - Math.exp(-((x / 108) ** 2))
  return -8 - (x < 0 ? 10 : 16) * rise
}

function makeStars() {
  let seed = Math.floor(Math.random() * 2147483646) + 1
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }

  const groups: StarGroup[] = []
  const byRole: Record<StarRole, string[]> = {
    deepBlue: [],
    deepViolet: [],
    dustSilver: [],
    dustGold: [],
    brightWarm: [],
    brightCool: []
  }
  for (const role of Object.keys(DEFS) as StarRole[]) {
    const def = DEFS[role]
    for (let i = 0; i < def.groups; i++) {
      const id = `${role}-${i}`
      byRole[role].push(id)
      groups.push({
        id,
        role,
        path: '',
        width: def.width,
        base: def.base * (0.78 + random() * 0.44),
        peak: Math.min(1, def.peak * (0.82 + random() * 0.24)),
        rate: def.rateMin + random() * (def.rateMax - def.rateMin),
        mod: 0.37 + random() * 0.52,
        phase: random() * Math.PI * 2,
        sharp: def.sharpMin + random() * (def.sharpMax - def.sharpMin)
      })
    }
  }
  const lines = new Map(groups.map(group => [group.id, [] as string[]]))
  function add(role: StarRole, path: string) {
    const pool = byRole[role]
    const group = pool[Math.floor(random() * pool.length)]
    lines.get(group)!.push(path)
  }

  for (let i = 0; i < 160; i++) {
    const x = random() * 432 - 216
    const y = horizon(x) - 22 - 195 * random() ** 0.82
    add(random() < 0.72 ? 'deepBlue' : 'deepViolet', dot(x, y))
  }

  // 星尘向下混入远沙，越靠近沙面暖色越多。
  for (let i = 0; i < 520; i++) {
    const x = random() * 432 - 216
    const depth = random()
    const y = horizon(x) - 158 + 148 * depth + 42 * depth ** 4 * random()
    add(random() < 0.62 - 0.4 * depth ** 2 ? 'dustSilver' : 'dustGold', dot(x, y))
  }

  for (let i = 0; i < 26; i++) {
    const x = random() * 412 - 206
    const y = i < 9 ? horizon(x) - 10 - random() * 120 : horizon(x) - 25 - random() * 185
    const size = 0.9 + random() * 0.9
    add(
      i < 16 ? 'brightWarm' : 'brightCool',
      `${dot(x, y)}M${(x - size).toFixed(1)} ${y.toFixed(1)}h${(size * 2).toFixed(1)}M${x.toFixed(
        1
      )} ${(y - size).toFixed(1)}v${(size * 2).toFixed(1)}`
    )
  }

  return groups.map(group => ({ ...group, path: lines.get(group.id)!.join('') }))
}

export const STAR_GROUPS = makeStars()
