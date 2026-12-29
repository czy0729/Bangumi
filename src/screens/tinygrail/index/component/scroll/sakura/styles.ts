/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:00:00
 *
 * 樱花铁道样式
 */
import { _ } from '@stores'
import { TRAIN_WIDTH } from './utils'

export const RAILWAY_HEIGHT = 34

export const SAKURA = {
  accent: '#91465e',
  sky: '#e6f1fb',
  mist: '#fff6f7',
  bark: '#805963',
  bud: '#bc597b',
  petal: '#ea91ab',
  blush: '#fac4d3',
  pearl: '#fff3f6',
  steel: '#60768a',
  rail: '#9aaebd',
  ivory: '#fffaf0',
  stripe: '#e6bf78'
} as const

export const styles = _.create({
  sky: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  branch: { position: 'absolute', top: 0, left: -6, width: '45%', maxWidth: 210, height: 164 },
  railway: { height: RAILWAY_HEIGHT },
  embankment: { position: 'absolute', left: 0, right: 0, bottom: -8, height: 58 },
  platform: { position: 'absolute', top: 22, left: '50%', marginLeft: -70, width: 140, height: 23 },
  train: { position: 'absolute', top: 17, left: 0, width: TRAIN_WIDTH, height: 28 },
  headlight: { position: 'absolute', top: 31, left: -10, width: 21, height: 12 },
  grove: { position: 'absolute', top: -6, left: -12, width: 92, height: 64 },
  east: {
    position: 'absolute',
    top: 13,
    right: -12,
    width: 65,
    height: 45,
    transform: [{ scaleX: -1 }]
  },
  verge: { position: 'absolute', left: 0, right: 0, top: 45, height: 37 },
  track: { flex: 1 },
  petal: { position: 'absolute', left: -6, top: -4, width: 12, height: 8 }
})
