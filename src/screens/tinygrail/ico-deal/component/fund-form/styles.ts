/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 10:00:00
 *
 * ICO 注资台样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_BADGE, COLOR_SECONDARY, SPACE, cardStyle, pageStyles } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const { section } = pageStyles()
  return {
    section,
    card: cardStyle(),
    panel: { padding: SPACE.block },
    inputRow: { ...flexStyle(), gap: SPACE.row },
    inputBox: { flex: 1, minWidth: 0 },
    submit: { flexShrink: 0 },
    captionRow: {
      ...flexStyle({ wrap: 'wrap' }),
      columnGap: SPACE.block,
      rowGap: SPACE.inline
    },
    captionLeft: { ...flexStyle({ wrap: 'wrap' }), gap: SPACE.row, flexShrink: 1 },
    secondary: { fontVariant: ['tabular-nums'], color: _.select(...COLOR_SECONDARY) },
    balance: { fontVariant: ['tabular-nums'], color: _.colorTinygrailPlain },
    invested: {
      marginLeft: 'auto',
      fontVariant: ['tabular-nums'],
      color: _.select(...COLOR_BADGE.blue.color)
    },
    warning: { color: _.colorWarning }
  }
})
