/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 封面显隐入口样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  link: {
    ...flexStyle({ justify: 'center' }),
    minHeight: CONTROL.touch,
    minWidth: CONTROL.touch,
    gap: SPACE.inline
  },
  secondary: { color: _.select(...COLOR_SECONDARY) }
}))
