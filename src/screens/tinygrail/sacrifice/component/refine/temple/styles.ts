/*
 * @Author: czy0729
 * @Date: 2026-12-20 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 精炼圣殿信息与预览表样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_FIELD, COLOR_LINE, COLOR_SECONDARY, COLOR_WASH, CONTROL, RADIUS, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const line = _.select(...COLOR_LINE)
  const wash = _.select(...COLOR_WASH)
  return {
    card: {
      ...flexStyle({ align: 'start' }),
      padding: SPACE.block,
      gap: SPACE.block,
      borderRadius: RADIUS.lg,
      backgroundColor: wash
    },
    cover: { width: 76, height: 102, borderRadius: RADIUS.lg, overflow: 'hidden' },
    image: { position: 'absolute', top: 0, left: 0 },
    coverFallback: {
      ...flexStyle({ direction: 'column', justify: 'center' }),
      flex: 1,
      backgroundColor: _.colorTinygrailActive
    },
    info: { flex: 1, gap: SPACE.row },
    titleRow: { ...flexStyle(), gap: SPACE.row },
    metrics: { ...flexStyle(), gap: SPACE.block },
    metric: { flex: 1, gap: SPACE.micro },
    sep: { width: _.hairlineWidth, height: 28, backgroundColor: line },
    table: { paddingTop: SPACE.inline },
    tr: { ...flexStyle(), minHeight: 28, gap: SPACE.inline },
    label: { width: 56 },
    cell: { flex: 1, fontVariant: ['tabular-nums'] },
    empty: { ...flexStyle({ direction: 'column', justify: 'center' }), padding: SPACE.block },
    field: {
      minHeight: CONTROL.field,
      backgroundColor: _.select(...COLOR_FIELD),
      borderWidth: _.hairlineWidth,
      borderColor: line,
      borderRadius: RADIUS.md
    },
    secondary: { color: _.select(...COLOR_SECONDARY) },
    number: { fontVariant: ['tabular-nums'] }
  }
})
