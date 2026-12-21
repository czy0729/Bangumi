/*
 * @Author: czy0729
 * @Date: 2024-03-07 21:10:24
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 竞拍表单自适应分栏
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, COLOR_WASH, CONTROL, RADIUS, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const wash = _.select(...COLOR_WASH)
  return {
    fields: { ...flexStyle({ wrap: 'wrap', align: 'stretch' }), gap: SPACE.row },
    price: { flexGrow: 1, flexBasis: 174, gap: SPACE.inline },
    quantity: { flexGrow: 1, flexBasis: 118, gap: SPACE.inline },
    inputWrap: {
      ...flexStyle(),
      backgroundColor: wash,
      borderRadius: RADIUS.md,
      overflow: 'hidden'
    },
    input: {
      height: CONTROL.field,
      borderWidth: 0,
      borderRadius: 0,
      backgroundColor: 'transparent'
    },
    fill: { flex: 1 },
    hint: {
      marginTop: SPACE.row,
      color: _.select(...COLOR_SECONDARY),
      fontVariant: ['tabular-nums']
    },
    link: {
      ...flexStyle({ justify: 'center' }),
      minHeight: CONTROL.touch,
      minWidth: CONTROL.touch,
      gap: SPACE.inline
    },
    secondary: { color: _.select(...COLOR_SECONDARY) }
  }
})
