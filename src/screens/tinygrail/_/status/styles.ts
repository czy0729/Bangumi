/*
 * @Author: czy0729
 * @Date: 2025-06-25 22:09:42
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 */
import { _ } from '@stores'
import { FACET, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  gems: { gap: SPACE.inline },
  facet: { color: FACET.color, opacity: _.select(...FACET.opacity) },
  badge: {
    width: 5,
    height: 5,
    marginLeft: 4,
    marginRight: 0.5,
    borderRadius: 5,
    overflow: 'hidden'
  },
  bid: {
    backgroundColor: _.colorBid
  },
  asks: {
    backgroundColor: _.colorAsk
  },
  auction: {
    backgroundColor: _.colorWarning
  },
  popover: {
    padding: 8
  }
}))
