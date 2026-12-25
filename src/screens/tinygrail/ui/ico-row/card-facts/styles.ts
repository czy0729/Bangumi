/*
 * @Author: czy0729
 * @Date: 2026-12-23 16:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:40:00
 *
 * ICO 卡片发行指标样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { computedLineHeight } from '@components/text/utils'
import { COLOR_ACCENT, COLOR_LINE, COLOR_SECONDARY, COLOR_WASH, RADIUS, SPACE } from '../../theme'
import { GOAL_COLUMN, LABEL } from '../ds'

export const memoStyles = _.memoStyles(() => {
  const numbers = { fontVariant: ['tabular-nums'] as ['tabular-nums'] }
  const gold = _.select(...COLOR_ACCENT)
  const lineHeight = computedLineHeight(LABEL.size, LABEL.lineHeight)
  return {
    content: { gap: SPACE.block },
    metrics: {
      paddingVertical: SPACE.row,
      borderRadius: RADIUS.md,
      backgroundColor: _.select(...COLOR_WASH),
      gap: SPACE.inline
    },
    metric: { flex: 1, minWidth: 0, gap: 0 },
    metricLabel: { color: _.select(...COLOR_SECONDARY), lineHeight: 15, minHeight: 0 },
    metricValue: {
      ...numbers,
      color: _.colorTinygrailPlain,
      lineHeight: 20,
      minHeight: 0
    },
    divider: { width: 1, height: SPACE.wide, backgroundColor: _.select(...COLOR_LINE) },
    label: { color: _.select(...COLOR_SECONDARY) },
    gold: { ...numbers, color: gold },
    value: { ...numbers, color: _.colorTinygrailPlain },
    upgrade: { gap: SPACE.block },
    levelBlock: { gap: SPACE.inline, width: 64, flexShrink: 0 },
    levelLine: { ...flexStyle({ justify: 'between' }), height: lineHeight },
    goals: { flex: 1, minWidth: 0, gap: SPACE.inline },
    line: { height: lineHeight, gap: SPACE.inline },
    target: {
      ...numbers,
      width: GOAL_COLUMN.target,
      color: _.select(...COLOR_SECONDARY),
      flexShrink: 0,
      textAlign: 'right'
    },
    barWrap: { flex: 1, minWidth: SPACE.row },
    gap: {
      ...numbers,
      width: GOAL_COLUMN.gap,
      color: _.select(...COLOR_SECONDARY),
      flexShrink: 0,
      textAlign: 'left'
    }
  }
})
