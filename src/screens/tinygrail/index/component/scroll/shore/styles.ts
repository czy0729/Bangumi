/*
 * @Author: czy0729
 * @Date: 2026-12-29 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 21:00:00
 *
 * 晨光湖岸样式
 */
import { _ } from '@stores'
import { RADIUS } from '@tinygrail/ui'
import { SHORE } from './utils'

export const styles = _.create({
  bank: { marginHorizontal: RADIUS.lg, height: 1 },
  insect: { position: 'absolute', left: -16, top: -10, width: 32, height: 20 },
  wings: { position: 'absolute', left: 0, top: 0 },
  ring: { position: 'absolute', left: -48, top: -2 * SHORE, width: 96, height: 2 * SHORE },
  glow: { position: 'absolute', left: -52, top: -8, width: 104, height: 16 }
})
