/*
 * @Author: czy0729
 * @Date: 2025-05-28 20:43:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 竞拍快捷填入样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  chips: {
    ...flexStyle({ justify: 'between', wrap: 'wrap' }),
    gap: SPACE.inline,
    marginBottom: SPACE.row
  },
  touch: { minHeight: CONTROL.small },
  chipRow: { ...flexStyle({ wrap: 'wrap' }), gap: SPACE.inline },
  value: { color: _.select('#a55345', '#ffb8a8'), fontVariant: ['tabular-nums'] },
  link: {
    ...flexStyle({ justify: 'center' }),
    minHeight: CONTROL.touch,
    minWidth: CONTROL.touch,
    gap: SPACE.inline
  },
  secondary: { color: _.select(...COLOR_SECONDARY) }
}))
