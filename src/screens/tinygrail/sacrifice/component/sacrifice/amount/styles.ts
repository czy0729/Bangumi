/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 献祭与出售数量表单样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, COLOR_WASH, CONTROL, RADIUS, SPACE } from '@tinygrail/ui'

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
    secondary: { color: _.select(...COLOR_SECONDARY) },
    row: { ...flexStyle(), gap: SPACE.row },
    fill: { flex: 1 },
    submitWidth: { width: 88 }
  }
})
