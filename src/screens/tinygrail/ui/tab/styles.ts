/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 文字导航项样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, SPACE } from '../theme'

export const memoStyles = _.memoStyles(() => ({
  section: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    minWidth: 50,
    minHeight: 48,
    paddingHorizontal: SPACE.block
  },
  secondary: { color: _.select(...COLOR_SECONDARY) }
}))
