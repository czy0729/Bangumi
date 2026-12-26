/*
 * @Author: czy0729
 * @Date: 2022-11-09 06:28:40
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import {
  COLOR_ACCENT,
  COLOR_WASH,
  COVER_SHADE_TEXT,
  FRAME_RADIUS,
  NARROW_WIDTH,
  SPACE
} from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  grid: {
    marginHorizontal: _.window.width < NARROW_WIDTH ? SPACE.block : SPACE.page,
    marginTop: SPACE.row,
    gap: SPACE.block,
    minHeight: 1
  },
  cover: {
    borderRadius: FRAME_RADIUS,
    backgroundColor: _.select(...COLOR_WASH)
  },
  shade: {
    ...flexStyle({ align: 'end', justify: 'center' }),
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 30,
    paddingBottom: SPACE.inline,
    paddingHorizontal: SPACE.inline
  },
  price: {
    color: COVER_SHADE_TEXT,
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  name: {
    marginTop: SPACE.inline,
    flexShrink: 1
  },
  remove: {
    ...flexStyle({ justify: 'center' }),
    position: 'absolute',
    top: SPACE.inline,
    right: SPACE.inline,
    width: SPACE.wide,
    height: SPACE.wide,
    borderRadius: SPACE.block,
    backgroundColor: _.colorTinygrailContainer
  },
  edit: { color: _.select(...COLOR_ACCENT) }
}))
