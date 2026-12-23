/*
 * @Author: czy0729
 * @Date: 2026-12-23 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:40:00
 *
 * 计数徽标样式
 */
import { _ } from '@stores'
import { COLOR_ACCENT, COLOR_BADGE, COUNT_BADGE, SPACE } from '../theme'
import { badgeBaseStyle } from '../surface'

export const memoStyles = _.memoStyles(() => ({
  badge: {
    ...badgeBaseStyle(),
    minWidth: COUNT_BADGE.minWidth,
    marginTop: COUNT_BADGE.offsetTop,
    borderRadius: SPACE.inline,
    textAlign: 'center'
  },
  bid: { color: _.colorBid, backgroundColor: _.colorDepthBid },
  asks: { color: _.colorAsk, backgroundColor: _.colorDepthAsk },
  auction: { color: _.select(...COLOR_ACCENT), backgroundColor: _.colorTinygrailActive },
  ico: {
    color: _.select(...COLOR_BADGE.blue.color),
    backgroundColor: _.select(...COLOR_BADGE.blue.backgroundColor)
  }
}))
