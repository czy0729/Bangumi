/*
 * @Author: czy0729
 * @Date: 2026-12-23 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * ICO 榜单条目样式
 */
import { flexStyle } from '@components'
import { computedLineHeight } from '@components/text/utils'
import { _ } from '@stores'
import { cardStyle } from '../surface'
import {
  BADGE_CAPTION,
  COLOR_ACCENT,
  COLOR_BADGE,
  COLOR_SECONDARY,
  COLOR_SELECTED,
  NARROW_WIDTH,
  ROW_LINE_MIN_HEIGHT,
  SPACE
} from '../theme'
import { PROGRESS_SHIFT_Y } from './ds'

export const memoStyles = _.memoStyles(() => {
  const narrow = _.window.width < NARROW_WIDTH
  const inset = narrow ? SPACE.block : SPACE.page
  const gold = _.select(...COLOR_ACCENT)
  const numbers = { fontVariant: ['tabular-nums'] as ['tabular-nums'] }
  const captionHeight = computedLineHeight(BADGE_CAPTION.size, BADGE_CAPTION.lineHeight)
  return {
    selected: { backgroundColor: _.select(...COLOR_SELECTED) },
    card: {
      ...cardStyle(),
      flexGrow: 1,
      padding: inset
    },
    cardHead: {
      ...flexStyle({ align: 'start' }),
      gap: narrow ? SPACE.row : SPACE.block
    },
    cardMain: { flex: 1, minWidth: 0 },
    cardLine: { ...flexStyle({ justify: 'between' }), minHeight: ROW_LINE_MIN_HEIGHT },
    cardTitleTouch: { ...flexStyle(), flex: 1, minWidth: 0, marginRight: SPACE.row },
    raisedTouch: { ...flexStyle(), flex: 1, minWidth: 0, marginRight: SPACE.row },
    raisedGroup: { ...flexStyle(), flexShrink: 1, minWidth: 0, gap: SPACE.row },
    raised: { ...flexStyle({ align: 'baseline' }), gap: SPACE.inline, flexShrink: 1, minWidth: 0 },
    amount: { ...numbers, color: gold, flexShrink: 1 },
    invested: {
      ...numbers,
      color: _.select(...COLOR_BADGE.blue.color),
      flexShrink: 0,
      position: 'relative',
      top: -1
    },
    content: { paddingTop: SPACE.block },
    name: { flexShrink: 1, minWidth: 0 },
    badgeRight: { flexShrink: 0, marginRight: SPACE.inline },
    badgeNoShrink: { flexShrink: 0 },
    level: { marginLeft: SPACE.inline },
    crown: { ...numbers, marginLeft: SPACE.inline, color: gold },
    metaClip: { width: '100%', height: captionHeight, overflow: 'hidden' },
    metaFlow: { width: '100%', columnGap: SPACE.inline, rowGap: SPACE.wide },
    progressRow: {
      ...flexStyle(),
      gap: SPACE.inline,
      transform: [{ translateY: PROGRESS_SHIFT_Y }]
    },
    progressFlex: { flex: 1, minWidth: 0 },
    progressLabel: { ...numbers, color: _.select(...COLOR_SECONDARY), flexShrink: 0 },
    details: {
      ...flexStyle({ wrap: 'wrap' }),
      columnGap: SPACE.row,
      rowGap: SPACE.micro,
      marginTop: SPACE.block
    },
    secondary: { ...numbers, color: _.select(...COLOR_SECONDARY) }
  }
})
