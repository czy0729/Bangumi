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
import { COLOR_LINE, COLOR_SECONDARY, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  member: {
    ...flexStyle(),
    width: '48%',
    minHeight: CONTROL.touch,
    paddingVertical: SPACE.inline,
    gap: SPACE.row
  },
  detail: { flex: 1, minWidth: 0, gap: SPACE.micro },
  name: { ...flexStyle(), gap: SPACE.inline },
  values: { ...flexStyle({ justify: 'between', align: 'baseline' }), gap: SPACE.inline },
  track: { height: 3, borderRadius: 2, backgroundColor: _.select(...COLOR_LINE) },
  bar: { height: 3, minWidth: 2, borderRadius: 2, backgroundColor: _.select('#29836f', _colorBid) },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  number: { fontVariant: ['tabular-nums'] }
}))
