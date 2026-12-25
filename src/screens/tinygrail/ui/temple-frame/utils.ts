/*
 * @Author: czy0729
 * @Date: 2024-03-05 04:21:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 10:20:00
 *
 * 圣殿外框渐变
 */
import { METALS, RAINBOW } from './ds'

import type { TempleTone } from './types'

/** 强制外框色对应的金属配色 */
export const TONE_METALS = {
  rainbow: METALS.pearl,
  violet: METALS.violet,
  gold: METALS.gold,
  silver: METALS.silver
} as const

function mixColor(from: string, to: string, ratio: number) {
  const parse = (hex: string) => [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16))
  const start = parse(from)
  const end = parse(to)
  return `#${start
    .map((value, index) =>
      Math.round(value + (end[index] - value) * ratio)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`
}

/** 圣殿外框渐变: 白金用虹彩, 其余等级用金属本色到浅色 */
export function frameGradient(metal: (typeof METALS)[keyof typeof METALS]) {
  if (metal === METALS.pearl) return [...RAINBOW]
  return [metal.edge, mixColor(metal.edge, metal.enamel, 0.65)]
}

/** 强制外框色对应的渐变, 供外框与名次水印共用 */
export function toneGradient(tone: TempleTone) {
  return frameGradient(TONE_METALS[tone])
}
