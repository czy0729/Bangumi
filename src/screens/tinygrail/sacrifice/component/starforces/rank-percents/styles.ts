/*
 * @Author: czy0729
 * @Date: 2024-03-07 18:39:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 通天塔档位表样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_ACCENT, COLOR_SECONDARY, CONTROL, RADIUS, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  rankPercents: {},
  header: {
    ...flexStyle(),
    paddingHorizontal: SPACE.inline,
    minHeight: CONTROL.chip,
    gap: SPACE.inline
  },
  item: {
    ...flexStyle(),
    minHeight: CONTROL.regular,
    paddingHorizontal: SPACE.inline,
    gap: SPACE.inline,
    borderRadius: RADIUS.sm
  },
  current: { backgroundColor: _.colorTinygrailActive },
  rank: { width: 44 },
  distance: { flex: 1.15 },
  fill: { flex: 1 },
  accent: { color: _.select(...COLOR_ACCENT) },
  secondary: { color: _.select(...COLOR_SECONDARY) }
}))
