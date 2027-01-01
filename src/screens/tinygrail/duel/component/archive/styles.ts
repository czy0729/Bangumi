/*
 * @Author: czy0729
 * @Date: 2026-12-20 12:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 03:46:00
 *
 * 圣殿对战战绩与胜率榜样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import {
  cardStyle,
  COLOR_LINE,
  COLOR_SECONDARY,
  COLOR_TAB,
  CONTROL,
  NARROW_WIDTH,
  pageStyles,
  SPACE
} from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const { section } = pageStyles()
  const narrow = _.window.width < NARROW_WIDTH
  const inset = narrow ? SPACE.block : SPACE.page
  const card = cardStyle()
  const line = _.select(...COLOR_LINE)
  const secondary = _.select(...COLOR_SECONDARY)
  return {
    wrap: { flex: 1 },
    tab: { paddingHorizontal: SPACE.inline },
    filters: {
      ...section,
      ...flexStyle({ wrap: 'wrap' }),
      paddingTop: SPACE.inline,
      columnGap: SPACE.row
    },
    filter: { ...flexStyle({ justify: 'center' }), minHeight: CONTROL.touch },
    rules: { marginLeft: 'auto', minHeight: CONTROL.touch, justifyContent: 'center' },
    content: { ...section, paddingTop: SPACE.inline, paddingBottom: _.bottom, gap: SPACE.block },
    rankRow: {
      ...card,
      ...flexStyle(),
      paddingHorizontal: inset,
      paddingVertical: SPACE.row,
      gap: narrow ? SPACE.row : SPACE.block
    },
    mine: { marginLeft: SPACE.inline, color: _.select(...COLOR_TAB) },
    name: { flexShrink: 1 },
    info: { flex: 1, minWidth: 0, gap: SPACE.inline },
    title: { gap: SPACE.inline },
    rate: { alignItems: 'flex-end', maxWidth: '36%', gap: SPACE.inline },
    number: { fontVariant: ['tabular-nums'] },
    secondary: { color: secondary, fontVariant: ['tabular-nums'] },
    record: { ...card, paddingHorizontal: inset, paddingVertical: SPACE.block },
    versus: { ...flexStyle({ align: 'start' }), gap: SPACE.inline },
    side: { flex: 1, minWidth: 0, alignItems: 'center', gap: SPACE.inline },
    identity: { alignSelf: 'stretch', gap: SPACE.inline },
    meta: { ...flexStyle(), gap: SPACE.inline },
    centeredMeta: { ...flexStyle({ justify: 'center' }), gap: SPACE.inline },
    score: { alignSelf: 'center', alignItems: 'center', gap: SPACE.inline, width: '28%' },
    details: {
      ...flexStyle({ justify: 'between', wrap: 'wrap' }),
      paddingTop: SPACE.row,
      marginTop: SPACE.block,
      borderTopWidth: _.hairlineWidth,
      borderTopColor: line,
      gap: SPACE.inline
    },
    summary: { ...card, ...flexStyle(), paddingVertical: SPACE.block },
    metric: { flex: 1, alignItems: 'center', gap: SPACE.inline },
    state: { paddingVertical: SPACE.huge * 2, alignItems: 'center' },
    link: { color: _.select(...COLOR_TAB) },
    pager: { ...flexStyle({ justify: 'center' }), gap: SPACE.wide },
    modal: { backgroundColor: _.colorTinygrailContainer },
    description: { lineHeight: 23, padding: SPACE.page }
  }
})
