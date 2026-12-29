/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:50:00
 *
 * 雨夜霓虹样式
 */
import { _ } from '@stores'
import { RADIUS } from '@tinygrail/ui'

export const RAIN = {
  accent: '#e4c9df',
  mist: '#c3cce8',
  rose: '#ff91bf',
  violet: '#c79afa',
  cyan: '#71d9ef',
  mint: '#84e3c6',
  peach: '#ffac82',
  blue: '#88adff',
  amber: '#ffdaaf',
  pavement: '#080e16'
} as const

export const LIGHTS = [
  { x: 27, y: 280, color: RAIN.rose, depth: 22 },
  { x: 61, y: 292, color: RAIN.cyan, depth: 17 },
  { x: 83, y: 295, color: RAIN.violet, depth: 15 },
  { x: 136, y: 301, color: RAIN.peach, depth: 10 },
  { x: 278, y: 297, color: RAIN.blue, depth: 11 },
  { x: 318, y: 302, color: RAIN.mint, depth: 14 },
  { x: 354, y: 291, color: RAIN.rose, depth: 18 },
  { x: 408, y: 272, color: RAIN.violet, depth: 24 }
] as const

export const WATER = 40
export const OVERLAP = 14
export const TILE = 210

export const styles = _.create({
  scene: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: RAIN.pavement,
    overflow: 'hidden'
  },
  sky: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  pool: { position: 'absolute', left: 0, right: 0, height: 168 + OVERLAP },
  water: { position: 'absolute', left: 0, right: 0, top: OVERLAP, height: 168 },
  skyLayer: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 },
  cloud: { position: 'absolute', left: '-15%', right: '-15%', height: '32%' },
  high: { top: '26%' },
  low: { top: '48%' },
  sheet: { position: 'absolute', top: -TILE, left: '-32%', right: '-32%', height: TILE * 4 },
  sideSheet: { position: 'absolute', top: -TILE, width: 12, height: TILE * 10 },
  shower: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
  track: { flex: 1 },
  edge: { marginHorizontal: RADIUS.lg, height: 0 },
  splash: { position: 'absolute', top: -32, height: 34, width: 48, marginLeft: -24 },
  gutter: { position: 'absolute', bottom: 0, width: 12, overflow: 'hidden' },
  west: { left: -12 },
  east: { right: -12 }
})
