/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 排序下拉入口样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, CONTROL, ICON, SPACE } from '../theme'

export const memoStyles = _.memoStyles(() => ({
  link: {
    ...flexStyle({ justify: 'center' }),
    minHeight: CONTROL.touch,
    minWidth: CONTROL.touch,
    gap: SPACE.inline
  },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  sortArrow: {
    width: ICON.sm,
    height: ICON.lg,
    lineHeight: ICON.lg,
    textAlign: 'center'
  }
}))
