/*
 * @Author: czy0729
 * @Date: 2026-12-29 20:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 20:00:00
 *
 * 飘雪与积雪样式
 */
import { _ } from '@stores'
import { FACET, RADIUS } from '@tinygrail/ui'
import { BANK_HEIGHT, MAX_DEPTH } from './utils'

export const styles = _.create({
  bank: { flex: 1, marginHorizontal: RADIUS.md },
  flake: {
    position: 'absolute',
    left: -3,
    top: -6,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: FACET.color
  },
  slope: { position: 'absolute', left: 0, right: 0, top: -MAX_DEPTH, height: BANK_HEIGHT },
  shade: { position: 'absolute', left: 0, top: 0, width: 140, height: 16 }
})
