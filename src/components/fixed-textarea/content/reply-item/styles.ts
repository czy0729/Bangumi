/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  replys: {
    marginHorizontal: _.wind,
    borderTopWidth: _.hairlineWidth,
    borderTopColor: _.select('rgba(0, 0, 0, 0.1)', 'rgba(255, 255, 255, 0.1)')
  },
  reply: {
    paddingVertical: 12
  },
  lock: {
    paddingVertical: 12,
    paddingHorizontal: 6,
    marginLeft: 14
  }
}))
