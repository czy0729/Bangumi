/*
 * @Author: czy0729
 * @Date: 2025-04-28 22:30:53
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 董事会页头样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_ACCENT, COLOR_FIELD, COLOR_LINE, COLOR_SECONDARY, CONTROL, RADIUS, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  bar: {
    ...flexStyle(),
    minHeight: CONTROL.regular,
    marginBottom: SPACE.row,
    gap: SPACE.block
  },
  pool: {
    ...flexStyle(),
    flexShrink: 1,
    minHeight: CONTROL.chip,
    gap: SPACE.inline,
    paddingHorizontal: SPACE.block,
    borderRadius: RADIUS.sm,
    backgroundColor: _.colorTinygrailActive
  },
  sort: { marginLeft: 'auto' },
  accent: { color: _.select(...COLOR_ACCENT) },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  number: { fontVariant: ['tabular-nums'] },
  chip: {
    ...flexStyle({ justify: 'center' }),
    minWidth: 0,
    minHeight: CONTROL.chip,
    paddingHorizontal: SPACE.block,
    backgroundColor: _.select(...COLOR_FIELD),
    borderWidth: 1,
    borderColor: _.select(...COLOR_LINE),
    borderRadius: RADIUS.sm
  }
}))
