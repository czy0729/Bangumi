/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 05:30:00
 *
 * 文本展开按钮样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_SECONDARY, CONTROL, SPACE } from '../theme'

export const memoStyles = _.memoStyles(() => ({
  link: {
    ...flexStyle({ justify: 'center' }),
    minHeight: CONTROL.touch,
    minWidth: CONTROL.touch,
    gap: SPACE.inline
  },
  secondary: { color: _.select(...COLOR_SECONDARY) }
}))
