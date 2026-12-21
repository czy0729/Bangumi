/*
 * @Author: czy0729
 * @Date: 2024-03-08 02:41:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 上周竞拍概览样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_FIELD, COLOR_LINE, COLOR_SECONDARY, CONTROL, RADIUS, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const secondary = _.select(...COLOR_SECONDARY)
  return {
    head: { paddingVertical: SPACE.inline, gap: SPACE.inline },
    metrics: { ...flexStyle({ align: 'stretch' }), gap: SPACE.row, marginTop: SPACE.inline },
    metric: { flex: 1, padding: SPACE.row, gap: SPACE.micro },
    empty: { paddingVertical: SPACE.wide },
    between: { ...flexStyle({ justify: 'between', wrap: 'wrap' }), gap: SPACE.inline },
    field: {
      minHeight: CONTROL.field,
      backgroundColor: _.select(...COLOR_FIELD),
      borderWidth: _.hairlineWidth,
      borderColor: _.select(...COLOR_LINE),
      borderRadius: RADIUS.md
    },
    hint: { marginTop: SPACE.row, color: secondary, fontVariant: ['tabular-nums'] },
    secondary: { color: secondary }
  }
})
