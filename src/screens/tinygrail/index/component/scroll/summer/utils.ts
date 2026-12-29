/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:30:00
 *
 * 河堤草叶与萤火分布
 */
export const FIREFLIES = [
  [5, 36],
  [9, 17],
  [14, 56],
  [17, 25],
  [21, 9],
  [27, 16],
  [34, 7],
  [43, 11],
  [55, 8],
  [64, 14],
  [72, 8],
  [78, 22],
  [85, 13],
  [90, 35],
  [95, 16],
  [97, 59]
].map(([x, height], index) => ({
  x,
  height,
  phase: index * 2.4,
  size: 0.48 + ((index * 7) % 11) * 0.057,
  lift: 32 + ((index * 23) % 46),
  delay: (index * 107) % 330
}))

function blades(offset: number) {
  return Array.from({ length: 176 }, (_, i) => {
    const x = i * 2.5 - 4
    const height = (5 + 23 * (x / 216 - 1) ** 4) * (0.48 + 0.52 * Math.sin(i * 31.7 + offset) ** 2)
    const lean = Math.round(3 + Math.sin(i * 4.1 + offset) * 8)
    return `M${x} 48Q${x} 43 ${x + lean} ${Math.round(48 - height)}Q${x + 2} 43 ${x + 3} 48Z`
  }).join('')
}

export const REEDS = blades(0)
export const SHADOW = blades(2)
