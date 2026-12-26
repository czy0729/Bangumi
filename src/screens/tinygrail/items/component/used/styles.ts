/*
 * @Author: czy0729
 * @Date: 2022-11-08 16:31:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 19:00:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_LINE, COLOR_SECONDARY, RADIUS, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  btnShape: {
    ...flexStyle({ justify: 'center' }),
    flexShrink: 0,
    minHeight: 34,
    minWidth: 96,
    paddingHorizontal: SPACE.block,
    paddingVertical: SPACE.inline,
    borderRadius: RADIUS.pill
  },
  btnContent: {
    ...flexStyle({ justify: 'center' }),
    gap: SPACE.inline
  },
  bar: {
    ...flexStyle({ justify: 'between', align: 'center' }),
    gap: SPACE.row,
    marginHorizontal: SPACE.page,
    paddingVertical: SPACE.row,
    borderTopWidth: _.hairlineWidth,
    borderTopColor: _.select(...COLOR_LINE)
  },
  memo: {
    ...flexStyle({ align: 'center' }),
    flex: 1,
    minWidth: 0,
    gap: SPACE.row
  },
  secondary: {
    color: _.select(...COLOR_SECONDARY)
  },
  cell: {
    ...flexStyle({ align: 'center' }),
    flexShrink: 1,
    minWidth: 0,
    gap: SPACE.inline
  },
  cellText: {
    ...flexStyle({ direction: 'column', justify: 'center', align: 'start' }),
    flexShrink: 1,
    minWidth: 0
  },
  name: {
    color: _.colorTinygrailPlain
  },
  hint: {
    flex: 1,
    minWidth: 0,
    color: _.select(...COLOR_SECONDARY)
  }
}))
