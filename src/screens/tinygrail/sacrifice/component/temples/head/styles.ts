/*
 * @Author: czy0729
 * @Date: 2026-12-20 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 固定资产页头样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_ACCENT, COLOR_FIELD, COLOR_LINE, COLOR_SECONDARY, CONTROL, ICON, RADIUS, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const secondary = _.select(...COLOR_SECONDARY)
  const accent = _.select(...COLOR_ACCENT)
  return {
    bar: {
      ...flexStyle({ justify: 'between', wrap: 'wrap' }),
      gap: SPACE.row,
      minHeight: CONTROL.chip
    },
    control: { ...flexStyle(), gap: SPACE.inline },
    icon: { width: ICON.sm, height: ICON.lg, lineHeight: ICON.lg, textAlign: 'center' },
    actions: { ...flexStyle(), gap: SPACE.row },
    accent: { color: accent },
    secondary: { color: secondary },
    chip: {
      ...flexStyle({ justify: 'center' }),
      minWidth: 0,
      minHeight: CONTROL.chip,
      paddingHorizontal: SPACE.block,
      backgroundColor: _.select(...COLOR_FIELD),
      borderWidth: 1,
      borderColor: _.select(...COLOR_LINE),
      borderRadius: RADIUS.sm
    },
    chipActive: { borderColor: accent }
  }
})
