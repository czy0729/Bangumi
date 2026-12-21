/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 经营板块标题样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_SECONDARY, CONTROL, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const secondary = _.select(...COLOR_SECONDARY)
  return {
    tool: {
      ...flexStyle(),
      minHeight: _.window.height < 720 ? CONTROL.field : CONTROL.hero,
      paddingHorizontal: SPACE.block,
      gap: SPACE.block
    },
    summary: {
      flex: 1,
      textAlign: 'right',
      color: secondary,
      fontVariant: ['tabular-nums']
    },
    secondary: { color: secondary }
  }
})
