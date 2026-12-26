/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 00:35:00
 *
 * 小圣杯统一输入框样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import {
  COLOR_LINE,
  COLOR_SECONDARY,
  COLOR_WASH,
  CONTROL,
  RADIUS,
  SPACE
} from '../theme'

export const memoStyles = _.memoStyles(() => ({
  field: {
    ...flexStyle(),
    height: CONTROL.field,
    paddingHorizontal: SPACE.block,
    backgroundColor: _.select(...COLOR_WASH),
    borderRadius: RADIUS.md,
    gap: SPACE.row
  },
  search: {
    ...flexStyle(),
    height: CONTROL.chip,
    paddingHorizontal: SPACE.row,
    backgroundColor: _.select(...COLOR_WASH),
    borderWidth: 1,
    borderColor: _.select(...COLOR_LINE),
    borderRadius: RADIUS.sm,
    gap: SPACE.inline
  },
  inputWrap: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    justifyContent: 'center'
  },
  fieldInput: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderWidth: 0,
    borderRadius: 0,
    backgroundColor: 'transparent',
    color: _.colorTinygrailPlain,
    fontSize: 16,
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  searchInput: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderWidth: 0,
    borderRadius: 0,
    backgroundColor: 'transparent',
    color: _.colorTinygrailPlain,
    fontSize: 13
  },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  clear: {
    ...flexStyle(),
    width: CONTROL.small,
    height: CONTROL.small,
    marginRight: -SPACE.row,
    justifyContent: 'center'
  }
}))
