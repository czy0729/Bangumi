/*
 * @Author: czy0729
 * @Date: 2024-03-07 06:59:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 献祭滑块布局
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_ACCENT, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  slider: { ...flexStyle(), gap: SPACE.inline },
  fill: { flex: 1 },
  link: {
    ...flexStyle({ justify: 'center' }),
    minHeight: CONTROL.touch,
    minWidth: CONTROL.touch,
    gap: SPACE.inline
  },
  accent: { color: _.select(...COLOR_ACCENT) }
}))
