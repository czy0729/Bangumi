/*
 * @Author: czy0729
 * @Date: 2026-12-29 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 15:00:00
 *
 * 晴日雪原的冰晶分布
 */
const PATCHES = [
  [7, 18],
  [43, 21],
  [87, 20],
  [97, 35],
  [53, 40],
  [12, 45],
  [81, 52],
  [3, 63],
  [22, 73],
  [92, 75],
  [67, 83],
  [39, 86]
] as const

function createCrystals() {
  let seed = 211
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }

  return PATCHES.map(([left, top], index) => {
    let path = ''
    for (let i = 0; i < 18; i++) {
      const x = (random() - 0.5) * 72
      const y = (random() - 0.5) * 20 + x * (index % 2 ? 0.13 : -0.1)
      const radius = (0.4 + random() * 1.3) * (0.65 + top / 120)
      const r = radius.toFixed(1)
      path += `M${x.toFixed(1)} ${y.toFixed(1)}l${r} -${r} ${r} ${r} -${r} ${r}Z`
    }
    return {
      left: `${left}%` as const,
      top: `${top}%` as const,
      phase: index * 2.4,
      speed: 1.1 + random() * 0.9,
      path
    }
  })
}

export const CRYSTALS = createCrystals()
