/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 01:55:00
 *
 * 排名变化徽标样式
 */
import { _ } from '@stores'
import { COLOR_ACCENT, COLOR_BADGE, quoteStyles } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const quote = quoteStyles()
  return {
    badge: {
      flexShrink: 0
    },
    up: {
      color: quote.success.color,
      backgroundColor: quote.success.backgroundColor
    },
    down: {
      color: quote.danger.color,
      backgroundColor: quote.danger.backgroundColor
    },
    fresh: {
      color: _.select(...COLOR_ACCENT),
      backgroundColor: _.select(...COLOR_BADGE.gold.backgroundColor)
    }
  }
})
