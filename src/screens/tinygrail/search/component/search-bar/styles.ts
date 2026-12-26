/*
 * @Author: czy0729
 * @Date: 2022-11-09 06:33:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 */
import { _ } from '@stores'
import {
  COLOR_ACCENT,
  COLOR_WASH,
  CONTROL,
  NARROW_WIDTH,
  RADIUS,
  SPACE
} from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  bar: {
    marginHorizontal: _.window.width < NARROW_WIDTH ? SPACE.block : SPACE.page,
    marginVertical: SPACE.row,
    minHeight: CONTROL.touch,
    paddingRight: SPACE.inline,
    backgroundColor: _.select(...COLOR_WASH),
    borderRadius: RADIUS.md
  },
  input: {
    height: CONTROL.touch,
    borderWidth: 0,
    paddingHorizontal: SPACE.block,
    gap: SPACE.row,
    backgroundColor: 'transparent'
  },
  text: { fontSize: 15 },
  action: { color: _.select(...COLOR_ACCENT) },
  button: {
    minHeight: CONTROL.small,
    minWidth: CONTROL.touch + SPACE.page,
    marginLeft: SPACE.inline,
    borderRadius: RADIUS.sm,
    borderWidth: 0,
    backgroundColor: _.colorTinygrailContainer
  }
}))
