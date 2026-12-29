/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 月下祈愿样式
 */
import { StyleSheet } from 'react-native'
import { SPACE } from '@tinygrail/ui'

const SKYLINE = 348
export const ROOF_EDGE = SKYLINE - SPACE.wide - 207

export const styles = StyleSheet.create({
  scene: { ...StyleSheet.absoluteFill, backgroundColor: '#080e16', overflow: 'hidden' },
  skyline: { position: 'absolute', bottom: 0, left: 0, right: 0, height: SKYLINE },
  moon: { position: 'absolute', top: 0, right: -47, width: 220, height: 220 },
  veil: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(8, 14, 22, 0.23)' },
  mist: { position: 'absolute', top: 64, right: -30, width: 200, height: 78 },
  windows: { position: 'absolute', top: 140, width: '100%', height: 50 },
  fence: { position: 'absolute', top: 188, width: '100%', height: 16 },
  clouds: { position: 'absolute', top: 72, left: -24, right: -24, height: 104 },
  tower: { position: 'absolute', top: 50, right: 0, width: 80, height: 170 },
  roof: { ...StyleSheet.absoluteFill },
  birds: { position: 'absolute', top: 57, right: 21, width: 32, height: 16 },
  train: { position: 'absolute', top: 156, right: 16, width: 58, height: 6 },
  track: { flex: 1 },
  profile: { position: 'absolute', top: -6, left: -8, width: 48, height: 30 },
  sideLayer: { position: 'absolute', top: 0, left: 0, width: 48, height: 30 },
  muzzle: { position: 'absolute', top: 2, left: 26, width: 17, height: 16 },
  mask: { position: 'absolute', top: -4, left: 0, width: 32, height: 26, overflow: 'hidden' },
  cat: { position: 'absolute', top: -22, left: -16, width: 32, height: 26 },
  body: { position: 'absolute', top: 0, left: 0, width: 32, height: 26 },
  face: { position: 'absolute', top: 0, left: 8, width: 16, height: 15 },
  ears: { position: 'absolute', top: -1, left: 0, width: 16, height: 8 },
  eyes: { position: 'absolute', top: 8, left: 0, width: 16, height: 4 },
  paws: { position: 'absolute', top: 19, left: 9, width: 14, height: 6 },
  head: { position: 'absolute', top: 10, left: 20, width: 62, height: 52 },
  lock: { position: 'absolute', top: 24, left: -4, width: 32, height: 26 },
  star: { position: 'absolute', top: 12, left: 36, width: 18, height: 14 },
  girl: { position: 'absolute', top: 108, left: 0, width: 102, height: 126 },
  ribbon: { position: 'absolute', top: 156, left: 0, width: 54, height: 32 }
})
