/*
 * @Author: czy0729
 * @Date: 2022-11-11 06:55:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 03:35:00
 *
 * 番市首富行样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import {
  COLOR_SECONDARY,
  COLOR_SELECTED,
  COLOR_TAB,
  NARROW_WIDTH,
  ROW_LINE_MIN_HEIGHT,
  SPACE
} from '@tinygrail/ui'
import { SECONDARY_WIDTH } from './ds'

export const memoStyles = _.memoStyles(() => {
  const narrow = _.window.width < NARROW_WIDTH
  return {
    row: {
      ...flexStyle(),
      gap: narrow ? SPACE.row : SPACE.block,
      paddingHorizontal: narrow ? SPACE.block : SPACE.page,
      paddingVertical: SPACE.row,
      backgroundColor: _.colorTinygrailContainer
    },
    me: { backgroundColor: _.select(...COLOR_SELECTED) },
    body: { flex: 1, minWidth: 0 },
    line: { ...flexStyle({ justify: 'between' }), minHeight: ROW_LINE_MIN_HEIGHT },
    title: { ...flexStyle(), flex: 1, minWidth: 0, marginRight: SPACE.row },
    name: { flexShrink: 1 },
    tag: { flexShrink: 0, marginLeft: SPACE.row },
    meTag: {
      flexShrink: 0,
      marginLeft: SPACE.row,
      color: _.select(...COLOR_TAB)
    },
    context: {
      flexShrink: 0,
      marginLeft: SPACE.row,
      color: _.select(...COLOR_SECONDARY),
      fontVariant: ['tabular-nums'] as ['tabular-nums']
    },
    amount: { flexShrink: 0, fontVariant: ['tabular-nums'] as ['tabular-nums'] },
    bar: { flex: 1, minWidth: 0 },
    secondary: {
      ...flexStyle({ align: 'baseline', justify: 'end' }),
      flexShrink: 0,
      width: SECONDARY_WIDTH,
      marginLeft: SPACE.block
    },
    secondaryLabel: {
      marginRight: SPACE.inline,
      color: _.select(...COLOR_SECONDARY)
    },
    secondaryValue: {
      color: _.colorTinygrailPlain,
      fontVariant: ['tabular-nums'] as ['tabular-nums']
    }
  }
})
