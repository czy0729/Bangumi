/*
 * @Author: czy0729
 * @Date: 2022-11-08 16:31:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 02:54:00
 *
 * 道具消耗与上次使用组合样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_LINE, COLOR_SECONDARY, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  footer: {
    paddingVertical: SPACE.row,
    borderTopWidth: _.hairlineWidth,
    borderTopColor: _.select(...COLOR_LINE)
  },
  row: {
    gap: SPACE.row
  },
  cost: {
    ...flexStyle(),
    flex: 1,
    gap: SPACE.row,
    minHeight: CONTROL.touch
  },
  action: { minHeight: CONTROL.touch, justifyContent: 'center' },
  secondary: {
    color: _.select(...COLOR_SECONDARY)
  },
  value: {
    flex: 1,
    fontVariant: ['tabular-nums']
  },
  memo: {
    flex: 1,
    minWidth: 0,
    gap: SPACE.inline
  },
  cell: {
    ...flexStyle(),
    minHeight: CONTROL.touch,
    flexShrink: 1,
    minWidth: 0,
    gap: SPACE.inline
  },
  cellText: {
    ...flexStyle({ direction: 'column', justify: 'center', align: 'start' }),
    flexShrink: 1,
    minWidth: 0
  }
}))
