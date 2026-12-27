/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 奖励明细样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { cardStyle, COLOR_LINE, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  wrap: { ...cardStyle(), marginTop: SPACE.row, padding: SPACE.block },
  row: { ...flexStyle(), gap: SPACE.row, minHeight: CONTROL.touch, paddingVertical: SPACE.inline },
  info: { flex: 1, minWidth: 0 },
  nameRow: flexStyle(),
  name: { lineHeight: 16, flexShrink: 1 },
  level: { marginLeft: SPACE.inline, lineHeight: 16, flexShrink: 0 },
  value: { maxWidth: '48%', fontVariant: ['tabular-nums'] },
  summary: {
    paddingTop: SPACE.row,
    marginTop: SPACE.row,
    gap: SPACE.inline,
    borderTopWidth: _.hairlineWidth,
    borderTopColor: _.select(...COLOR_LINE)
  },
  summaryLine: { lineHeight: 18, fontVariant: ['tabular-nums'] }
}))
