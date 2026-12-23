/*
 * @Author: czy0729
 * @Date: 2026-12-23 23:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:40:00
 *
 * 列表行骨架样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import {
  COLOR_SECONDARY,
  COLOR_SELECTED,
  NARROW_WIDTH,
  RADIUS,
  ROW_AVATAR_SIZE,
  ROW_LINE_MIN_HEIGHT,
  SPACE
} from '../theme'

export const memoStyles = _.memoStyles(() => {
  const narrow = _.window.width < NARROW_WIDTH
  const inset = narrow ? SPACE.block : SPACE.page
  return {
    row: {
      ...flexStyle({ align: 'start' }),
      gap: narrow ? SPACE.row : SPACE.block,
      paddingHorizontal: inset,
      paddingVertical: SPACE.row,
      backgroundColor: _.colorTinygrailContainer
    },
    selected: { backgroundColor: _.select(...COLOR_SELECTED) },
    artwork: { width: ROW_AVATAR_SIZE, height: ROW_AVATAR_SIZE, borderRadius: RADIUS.sm },
    bookmark: { position: 'absolute', top: -1, left: SPACE.inline },
    check: { position: 'absolute', right: -3, bottom: -3 },
    body: { flex: 1, minWidth: 0 },
    line: { ...flexStyle(), minHeight: ROW_LINE_MIN_HEIGHT },
    title: { ...flexStyle(), flex: 1, minWidth: 0, marginRight: SPACE.row },
    meta: { ...flexStyle(), flex: 1, minWidth: 0, gap: SPACE.inline },
    menu: {
      ...flexStyle({ justify: 'center' }),
      height: ROW_LINE_MIN_HEIGHT,
      marginRight: -SPACE.block,
      paddingTop: SPACE.inline,
      transform: [{ translateX: SPACE.micro }]
    },
    details: {
      ...flexStyle({ wrap: 'wrap' }),
      columnGap: SPACE.row,
      rowGap: SPACE.micro,
      paddingTop: SPACE.inline
    },
    secondary: {
      color: _.select(...COLOR_SECONDARY),
      fontVariant: ['tabular-nums'] as ['tabular-nums']
    }
  }
})
