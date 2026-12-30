/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 00:55:00
 *
 * 夏夜流萤样式
 */
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'

export const SUMMER = {
  accent: '#f4eda4',
  cobalt: '#080f1d',
  horizon: '#384455',
  cloud: '#8898ad',
  dusk: '#182434',
  light: '#ffda9e',
  water: '#0d1a24',
  bank: '#050c10',
  deep: '#080e16',
  grass: '#102523',
  leaf: '#285047',
  pollen: '#95ae70',
  glow: '#c2ff58',
  core: '#ffffbc',
  night: '#0b1834',
  river: '#172d52',
  shore: '#07131f',
  meadowShade: '#0b1c16',
  moon: '#fff4cf',
  silver: '#dcecff',
  weed: '#173a30'
} as const

export const styles = _.create({
  sky: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  cloud: { position: 'absolute', left: -10, top: -60, width: 200, height: 80 },
  moon: { position: 'absolute', left: -58, top: -58, width: 116, height: 116 },
  meadow: { position: 'absolute', left: 0, right: 0, top: 0, bottom: SPACE.wide },
  grass: { position: 'absolute', left: 0, right: 0, bottom: -SPACE.wide, height: 68 },
  tuft: { position: 'absolute', bottom: -44, width: 72, height: 88 },
  left: { left: -6 },
  right: { right: -9 },
  fly: { position: 'absolute', bottom: -12, marginLeft: -12, width: 24, height: 24 },
  flyGlow: {
    position: 'absolute',
    left: 1,
    top: 1,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: SUMMER.glow,
    opacity: 0.06
  },
  flyHalo: {
    position: 'absolute',
    left: 5,
    top: 5,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: SUMMER.glow,
    opacity: 0.12
  },
  flyAura: {
    position: 'absolute',
    left: 8,
    top: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: SUMMER.glow,
    opacity: 0.32
  },
  flyCore: {
    position: 'absolute',
    left: 10.1,
    top: 10.1,
    width: 3.8,
    height: 3.8,
    borderRadius: 1.9,
    backgroundColor: SUMMER.core
  }
})
