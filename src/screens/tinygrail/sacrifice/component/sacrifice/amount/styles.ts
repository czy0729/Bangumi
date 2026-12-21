/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 献祭与出售数量表单样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_ACCENT, COLOR_SECONDARY, COLOR_WASH, CONTROL, RADIUS, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const wash = _.select(...COLOR_WASH)
  return {
    label: {
      ...flexStyle({ justify: 'between', wrap: 'wrap' }),
      gap: SPACE.inline,
      marginTop: SPACE.block,
      marginBottom: SPACE.row
    },
    field: {
      height: CONTROL.field,
      borderRadius: RADIUS.md,
      paddingHorizontal: SPACE.block,
      backgroundColor: wash,
      color: _.colorTinygrailPlain,
      fontVariant: ['tabular-nums'],
      fontSize: 16
    },
    stat: {
      ...flexStyle({ justify: 'center', align: 'center' }),
      gap: SPACE.inline,
      paddingHorizontal: SPACE.row,
      paddingVertical: SPACE.micro,
      borderRadius: RADIUS.sm,
      backgroundColor: wash
    },
    statLabel: { color: _.select(...COLOR_SECONDARY) },
    statValue: { color: _.select(...COLOR_ACCENT), fontVariant: ['tabular-nums'] },
    row: { ...flexStyle(), gap: SPACE.row },
    fill: { flex: 1 },
    submitWidth: { width: 88 }
  }
})
