/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:55:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:55:00
 *
 * 极夜流光样式
 */
import { _ } from '@stores'
import { SNOW_SPAN, TILE } from './utils'

export const styles = _.create({
  curtain: { position: 'absolute', left: '-7%', right: '-7%', top: '-7%', height: '72%' },
  glow: { position: 'absolute', left: '-31%', top: 0, width: '62%', height: '86%' },
  powder: { position: 'absolute', bottom: 0, height: TILE, left: '-10%', right: '-10%' },
  track: { flex: 1 },
  side: { position: 'absolute', width: 18, bottom: 0, overflow: 'hidden' },
  left: { left: -14 },
  right: { right: -14 },
  sheet: { top: -SNOW_SPAN, height: SNOW_SPAN * 3, width: 18 },
  corner: { position: 'absolute', width: 12, height: 8, marginLeft: -6 }
})
