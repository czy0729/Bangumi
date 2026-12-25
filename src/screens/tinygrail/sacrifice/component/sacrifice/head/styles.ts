/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 05:45:00
 *
 * 献祭与出售切换样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_ACCENT, COLOR_SECONDARY, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  between: {
    ...flexStyle({ justify: 'between', wrap: 'wrap' }),
    gap: SPACE.inline,
    marginTop: SPACE.block
  },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  accent: { color: _.select(...COLOR_ACCENT) }
}))
