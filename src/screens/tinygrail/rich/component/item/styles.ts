/*
 * @Author: czy0729
 * @Date: 2022-11-11 06:55:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 17:10:00
 *
 * 番市首富榜单卡片样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import {
  COLOR_SECONDARY,
  COLOR_TAB,
  NARROW_WIDTH,
  ROW_LINE_MIN_HEIGHT,
  SPACE,
  cardStyle
} from '@tinygrail/ui'
import { SECONDARY_WIDTH } from './ds'

export const memoStyles = _.memoStyles(() => {
  const narrow = _.window.width < NARROW_WIDTH
  return {
    cell: {
      paddingHorizontal: narrow ? SPACE.block : SPACE.page,
      paddingBottom: SPACE.block
    },
    card: {
      ...cardStyle(),
      ...flexStyle(),
      gap: narrow ? SPACE.row : SPACE.block,
      paddingVertical: SPACE.row,
      paddingHorizontal: narrow ? SPACE.block : SPACE.page
    },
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
      color: _.select(...COLOR_SECONDARY),
      fontVariant: ['tabular-nums'] as ['tabular-nums']
    }
  }
})
