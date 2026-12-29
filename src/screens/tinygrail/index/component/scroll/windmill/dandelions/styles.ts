/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:50:00
 *
 * 蒲公英样式
 */
import { _ } from '@stores'
import { RADIUS } from '@tinygrail/ui'

export const styles = _.create({
  bank: { flex: 1, marginHorizontal: RADIUS.md },
  turf: { position: 'absolute', top: -10, left: -6, right: -6, height: 11 },
  flower: { position: 'absolute', top: -40, width: 40, height: 80 },
  puff: { position: 'absolute', left: 9, top: 3, width: 22, height: 22 },
  seed: { position: 'absolute', top: -6, left: -6, width: 12, height: 14 }
})
