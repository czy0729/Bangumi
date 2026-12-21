/*
 * @Author: czy0729
 * @Date: 2024-03-03 07:04:28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-01-15 12:41:43
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { _colorAsk, _colorBid } from '@styles/colors'
import { COLOR_ACCENT, COLOR_LINE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  progress: { gap: 2 },
  progressXs: { gap: 1 },
  track: { ...flexStyle(), minHeight: 9, gap: 3 },
  trackXs: { minHeight: 0 },
  rail: { flex: 1, backgroundColor: _.select(...COLOR_LINE), borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  healthy: { backgroundColor: _.select('#29836f', _colorBid) },
  danger: { backgroundColor: _.select('#c45255', _colorAsk) },
  inactive: { backgroundColor: _.colorTinygrailIcon },
  bonus: { backgroundColor: _.isDark ? '#a9caff' : _.colorTinygrailPrimary },
  warning: { backgroundColor: _.select(...COLOR_ACCENT) },
  heroText: { color: '#ffffff' },
  text: { fontVariant: ['tabular-nums'] }
}))
