/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 04:08:00
 *
 * 奖励明细样式
 */
import { _ } from '@stores'
import {
  cardStyle,
  COLOR_LINE,
  COLOR_SECONDARY,
  COLOR_SECTION,
  NARROW_WIDTH,
  ROW_LINE_MIN_HEIGHT,
  SPACE
} from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const narrow = _.window.width < NARROW_WIDTH
  return {
    wrap: {
      ...cardStyle(),
      marginTop: SPACE.row,
      paddingHorizontal: narrow ? SPACE.block : SPACE.page,
      paddingVertical: SPACE.block
    },
    heading: { gap: SPACE.inline },
    title: { gap: SPACE.row },
    row: { gap: narrow ? SPACE.row : SPACE.block, marginTop: SPACE.block },
    line: { minHeight: ROW_LINE_MIN_HEIGHT, gap: SPACE.inline },
    name: { flexShrink: 1 },
    value: { maxWidth: '46%', alignItems: 'flex-end', gap: SPACE.row },
    bar: { width: narrow ? 60 : 76 },
    number: { fontVariant: ['tabular-nums'] },
    secondary: { color: _.select(...COLOR_SECONDARY), fontVariant: ['tabular-nums'] },
    accent: { color: _.select(...COLOR_SECTION.blue) },
    gain: { color: _.colorBid },
    loss: { color: _.colorAsk },
    summary: {
      paddingTop: SPACE.row,
      marginTop: SPACE.block,
      gap: SPACE.inline,
      borderTopWidth: _.hairlineWidth,
      borderTopColor: _.select(...COLOR_LINE)
    }
  }
})
