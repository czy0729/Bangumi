/*
 * @Author: czy0729
 * @Date: 2024-03-03 07:04:28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_LINE, COLOR_SECONDARY, FACET, ICON, heroStyles } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  progress: { gap: 2 },
  progressXs: { gap: 1 },
  track: { ...flexStyle(), minHeight: 9, gap: 3 },
  trackXs: { minHeight: 0 },
  rail: { flex: 1, flexDirection: 'row' },
  slot: { flex: 1, backgroundColor: _.select(...COLOR_LINE) },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, flexDirection: 'row' },
  body: { flex: 1 },
  facet: { color: FACET.color, opacity: _.select(...FACET.opacity) },
  crack: { color: _.select(...COLOR_SECONDARY) },
  healthy: { backgroundColor: _.select('#31a38b', '#60d2b1') },
  danger: { backgroundColor: _.select('#e36b73', '#ff8789') },
  inactive: { backgroundColor: _.colorTinygrailIcon },
  bonus: { backgroundColor: _.select('#598fe0', '#88b8ff') },
  warning: { backgroundColor: _.select('#ce8c2e', '#ffbd61') },
  heroText: { color: heroStyles().value.color },
  head: flexStyle({ align: 'center' }),
  text: { flex: 1, fontVariant: ['tabular-nums'] },
  actionPad: { width: ICON.xs },
  action: { ...flexStyle({ justify: 'center' }), width: ICON.xs }
}))
