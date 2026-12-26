/*
 * @Author: czy0729
 * @Date: 2026-12-26 23:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 00:20:00
 *
 * 可展开搜索框样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_LINE, COLOR_SECONDARY, COLOR_WASH, CONTROL, RADIUS, SPACE } from '../theme'

export const memoStyles = _.memoStyles(() => ({
  button: {
    ...flexStyle({ align: 'center' }),
    height: CONTROL.chip,
    marginLeft: SPACE.row,
    borderWidth: 1,
    borderColor: _.select(...COLOR_LINE),
    borderRadius: RADIUS.sm,
    backgroundColor: _.select(...COLOR_WASH)
  },
  iconButton: {
    ...flexStyle({ justify: 'center' }),
    width: CONTROL.chip,
    paddingHorizontal: 0
  },
  buttonWithText: {
    ...flexStyle({ align: 'center' }),
    flex: 1,
    minWidth: 0,
    paddingHorizontal: SPACE.row,
    gap: SPACE.inline
  },
  icon: {
    color: _.select(...COLOR_SECONDARY)
  },
  text: {
    flexShrink: 1,
    minWidth: 0,
    color: _.colorTinygrailPlain
  },
  input: {
    flex: 1,
    minWidth: 0,
    marginLeft: SPACE.row
  }
}))
