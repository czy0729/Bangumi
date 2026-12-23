/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 董事会成员项样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { _colorBid } from '@styles/colors'
import { BADGE, COLOR_ACCENT, COLOR_LINE, COLOR_SECONDARY, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  member: {
    ...flexStyle(),
    width: '48%',
    minHeight: CONTROL.touch,
    paddingVertical: SPACE.inline,
    gap: SPACE.row
  },
  serial: {
    ...flexStyle({ direction: 'column' }),
    position: 'absolute',
    bottom: -SPACE.inline,
    left: -SPACE.inline,
    minWidth: BADGE.minWidth,
    paddingHorizontal: BADGE.paddingHorizontal,
    borderRadius: BADGE.borderRadius,
    backgroundColor: _.colorTinygrailContainer
  },
  podium: { backgroundColor: _.colorTinygrailActive },
  detail: { flex: 1, gap: SPACE.micro },
  name: { ...flexStyle(), gap: SPACE.inline },
  values: { ...flexStyle({ justify: 'between', align: 'baseline' }), gap: SPACE.inline },
  track: { height: 3, borderRadius: 2, backgroundColor: _.select(...COLOR_LINE) },
  bar: { height: 3, minWidth: 2, borderRadius: 2, backgroundColor: _.select('#29836f', _colorBid) },
  accent: { color: _.select(...COLOR_ACCENT) },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  number: { fontVariant: ['tabular-nums'] }
}))
