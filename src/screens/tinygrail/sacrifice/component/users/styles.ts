/*
 * @Author: czy0729
 * @Date: 2022-11-11 06:09:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 董事会成员列表样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  grid: { ...flexStyle({ justify: 'between', wrap: 'wrap', align: 'stretch' }) },
  hint: {
    marginTop: SPACE.row,
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums']
  },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  link: {
    ...flexStyle({ justify: 'center' }),
    minHeight: CONTROL.touch,
    minWidth: CONTROL.touch,
    gap: SPACE.inline
  }
}))
