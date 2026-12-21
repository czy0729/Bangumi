/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 效率测试与最近一次献祭样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_ACCENT, COLOR_SECONDARY, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const secondary = _.select(...COLOR_SECONDARY)
  return {
    row: { ...flexStyle(), gap: SPACE.row },
    link: {
      ...flexStyle({ justify: 'center' }),
      minHeight: CONTROL.touch,
      minWidth: CONTROL.touch,
      gap: SPACE.inline
    },
    accent: { color: _.select(...COLOR_ACCENT) },
    secondary: { color: secondary },
    fill: { flex: 1 }
  }
})
