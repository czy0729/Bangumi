/*
 * @Author: czy0729
 * @Date: 2026-12-29 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 15:00:00
 *
 * 白天水面反光分布
 */
const CENTERS = [
  [9, 14],
  [85, 18],
  [19, 24],
  [94, 30],
  [5, 37],
  [78, 41],
  [14, 47],
  [90, 52],
  [25, 58],
  [4, 62],
  [71, 64],
  [84, 68],
  [17, 72],
  [97, 76],
  [33, 79],
  [61, 82],
  [8, 85],
  [76, 87],
  [4, 5],
  [19, 7],
  [33, 4],
  [48, 6],
  [63, 5],
  [78, 7],
  [94, 4],
  [41, 12],
  [58, 16],
  [49, 25],
  [45, 36],
  [55, 43]
] as const

function createReflections() {
  let seed = 211
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }

  return CENTERS.map(([left, y], index) => {
    const depth = y / 100
    let silver = ''
    let gold = ''
    for (let row = -2; row <= 2; row++) {
      const center = (random() - 0.5) * 38
      const baseline = row * (3 + depth * 2) + random() * 2
      for (let i = -1; i <= 1; i++) {
        const x = center + i * (8 + random() * 13)
        const top = baseline + random() * 1.8
        const width = (3 + random() * (i ? 6 : 14)) * (0.8 + depth * 0.5)
        const height = 1.2 + random() * (1 + depth)
        const start = `${x.toFixed(1)} ${top.toFixed(1)}`
        const end = `${(x + width).toFixed(1)} ${top.toFixed(1)}`
        const crest = (x + width * 0.4).toFixed(1)
        const glint = `M${start}Q${crest} ${(top - height).toFixed(1)} ${end}Q${crest} ${(
          top + height
        ).toFixed(1)} ${start}Z`
        if (!i && depth > 0.25 && random() < 0.38) gold += glint
        else silver += glint
      }
    }

    return {
      left: `${left}%` as const,
      top: `${y}%` as const,
      depth,
      phase: index * 2.4,
      speed: 0.72 + random() * 0.55,
      silver,
      gold
    }
  })
}

export const REFLECTIONS = createReflections()
