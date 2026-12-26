/*
 * @Author: czy0729
 * @Date: 2024-03-05 04:21:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 13:48:32
 *
 * 圣殿外框金属配色
 */
export const METALS = {
  silver: { edge: '#a0afc4', enamel: '#eff4fc', ink: '#455573', gem: '#7c9ec4' },
  gold: { edge: '#e3ac48', enamel: '#fff1c9', ink: '#804710', gem: '#ed8a31' },
  violet: { edge: '#ad80e0', enamel: '#f2e7ff', ink: '#65338a', gem: '#a25ae0' },
  pearl: { edge: '#8aacdc', enamel: '#ebf8ff', ink: '#414e88', gem: '#e769a0' }
} as const

/** 小于等于该尺寸的封面使用紧凑精炼铭牌 */
export const FRAME_COMPACT_SIZE = 100

export const REFINE_TEXT = { size: 11, lineHeight: 14 } as const
export const REFINE_TEXT_COMPACT = { size: 9, lineHeight: 11 } as const

export { RAINBOW } from '../theme'
