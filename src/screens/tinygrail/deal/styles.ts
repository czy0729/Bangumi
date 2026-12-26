/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 *
 * 交易页公共样式
 */
import { _ } from '@stores'
import { COLOR_ACCENT, COLOR_CARD, COLOR_LINE, SPACE } from '@tinygrail/ui'
import { COMPACT_HEIGHT } from './ds'

export const ROW_HEIGHT = 24

export function cutStyles(height: number) {
  return {
    cut: {
      position: 'absolute' as const,
      left: 0,
      top: 0,
      borderColor: 'transparent',
      borderLeftWidth: Math.round(height / 4)
    },
    bidCut: { borderBottomWidth: height },
    askCut: { borderTopWidth: height }
  }
}

function dealStyles() {
  const sectionGap = _.window.height < COMPACT_HEIGHT ? SPACE.row : SPACE.block
  return {
    page: {
      flex: 1,
      backgroundColor: _.select(...COLOR_CARD)
    },
    number: { fontVariant: ['tabular-nums'] as ['tabular-nums'] },
    accent: { color: _.select(...COLOR_ACCENT) },
    section: {
      paddingVertical: sectionGap,
      borderTopWidth: _.hairlineWidth,
      borderTopColor: _.select(...COLOR_LINE)
    },
    trade: { paddingBottom: sectionGap },
    columns: { gap: SPACE.page },
    left: { flex: 1, minWidth: 0 },
    controls: {
      flex: 1,
      minWidth: 0,
      gap: SPACE.row
    },
    right: { width: '44%' as const },
    heading: { minHeight: ROW_HEIGHT, gap: SPACE.inline, marginBottom: SPACE.inline }
  }
}

export const memoStyles = _.memoStyles(dealStyles)
