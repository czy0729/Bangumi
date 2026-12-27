/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 回合出牌与结算样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { cardStyle, COLOR_LINE, COLOR_WASH, NARROW_WIDTH, RADIUS, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const compact = _.window.width < NARROW_WIDTH
  return {
    wrap: { paddingTop: SPACE.inline },
    section: { marginTop: SPACE.row },
    tags: { marginBottom: SPACE.row },
    row: { minHeight: _.window.height < 720 ? 52 : 60 },
    hand: { flex: 1, minWidth: 0 },
    action: {
      ...flexStyle(),
      minHeight: _.window.height < 720 ? 46 : 52,
      gap: compact ? SPACE.inline : SPACE.row,
      paddingHorizontal: compact ? SPACE.inline : SPACE.row,
      paddingVertical: SPACE.inline,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: _.select(...COLOR_LINE),
      backgroundColor: _.select(...COLOR_WASH),
      overflow: 'hidden'
    },
    tint: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, opacity: 0.09 },
    reverse: flexStyle({ direction: 'row-reverse' }),
    move: { ...flexStyle({ wrap: 'wrap' }), columnGap: SPACE.inline },
    name: { marginTop: SPACE.micro },
    lane: { width: compact ? 40 : 54 },
    verdict: { ...flexStyle({ direction: 'column', justify: 'center' }), minHeight: 40 },
    summary: {
      ...cardStyle(),
      ...flexStyle(),
      paddingVertical: SPACE.block,
      marginTop: SPACE.block
    },
    stats: { flex: 1, gap: SPACE.micro },
    detail: { marginTop: SPACE.inline, fontVariant: ['tabular-nums'] },
    divider: { height: 42 }
  }
})
