/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:30:00
 *
 * 星之力日志行样式
 */
import { _ } from '@stores'
import { USER_TEXT_OFFSET_Y } from '../ds'
import { COLOR_SECONDARY, SPACE } from '../../theme'

export const memoStyles = _.memoStyles(() => ({
  name: {
    flexShrink: 1,
    marginRight: SPACE.inline
  },
  time: {
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  badge: {
    flexShrink: 0
  },
  change: {
    flexShrink: 0
  },
  up: {
    color: _.colorBid,
    backgroundColor: _.colorDepthBid
  },
  down: {
    color: _.colorAsk,
    backgroundColor: _.colorDepthAsk
  },
  bid: {
    color: _.colorBid,
    backgroundColor: _.colorDepthBid
  },
  ask: {
    color: _.colorAsk,
    backgroundColor: _.colorDepthAsk
  },
  user: {
    flex: 1,
    minWidth: 0,
    color: _.select(...COLOR_SECONDARY),
    textAlign: 'right',
    transform: [{ translateY: -USER_TEXT_OFFSET_Y }]
  },
  from: {
    flexShrink: 0
  }
}))
