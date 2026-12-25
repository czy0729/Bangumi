/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 15:30:00
 *
 * 排名变化徽标样式
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => {
  return {
    badge: {
      flexShrink: 0
    },
    up: {
      color: _.colorBid,
      backgroundColor: _.colorDepthBid
    },
    down: {
      color: _.colorAsk,
      backgroundColor: _.colorDepthAsk
    }
  }
})
