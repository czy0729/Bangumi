/*
 * @Author: czy0729
 * @Date: 2024-03-07 21:25:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 竞拍滑块布局
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_ACCENT, COLOR_SECONDARY, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  slider: { marginTop: _.window.height < 720 ? 0 : SPACE.inline },
  between: { ...flexStyle({ justify: 'between', wrap: 'wrap' }), gap: SPACE.inline },
  row: { ...flexStyle(), gap: SPACE.row },
  fill: { flex: 1 },
  accent: { color: _.select(...COLOR_ACCENT) },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  submitWidth: { width: 88 }
}))
