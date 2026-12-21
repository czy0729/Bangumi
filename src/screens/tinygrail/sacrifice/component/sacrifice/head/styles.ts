/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 献祭与出售切换样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_ACCENT, COLOR_SECONDARY, COLOR_WASH, CONTROL, RADIUS, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  modes: {
    ...flexStyle(),
    padding: SPACE.inline,
    backgroundColor: _.select(...COLOR_WASH),
    borderRadius: RADIUS.md
  },
  mode: {
    ...flexStyle({ direction: 'column', justify: 'center' }),
    flex: 1,
    minHeight: CONTROL.small
  },
  selected: {
    backgroundColor: _.isDark ? '#223047' : _.colorTinygrailContainer,
    borderRadius: RADIUS.sm
  },
  between: {
    ...flexStyle({ justify: 'between', wrap: 'wrap' }),
    gap: SPACE.inline,
    marginTop: SPACE.block
  },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  accent: { color: _.select(...COLOR_ACCENT) }
}))
