/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 01:35:00
 *
 * 番市首富明细与规则面板样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import {
  COLOR_ACCENT,
  COLOR_LINE,
  COLOR_SECONDARY,
  CONTROL,
  ICON,
  NARROW_WIDTH,
  PAGE_BG,
  RADIUS,
  SPACE,
  cardStyle
} from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  screen: {
    flex: 1,
    backgroundColor: _.colorTinygrailContainer
  },
  header: {
    backgroundColor: _.colorTinygrailContainer,
    borderBottomWidth: _.hairlineWidth,
    borderBottomColor: _.select(...COLOR_LINE)
  },
  body: {
    flex: 1,
    backgroundColor: _.select(...PAGE_BG)
  },
  scroll: { flex: 1 },
  scrollContent: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    gap: SPACE.block,
    padding: _.window.width < NARROW_WIDTH ? SPACE.block : SPACE.page,
    paddingBottom: SPACE.huge
  },
  section: {
    ...cardStyle(),
    gap: SPACE.row,
    padding: SPACE.page,
    borderRadius: RADIUS.lg
  },
  playerHead: { ...flexStyle(), gap: SPACE.block },
  playerInfo: { flex: 1, minWidth: 0, gap: SPACE.micro },
  playerName: { color: _.colorTinygrailPlain },
  playerRank: {
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  sectionHead: { ...flexStyle({ justify: 'between' }), gap: SPACE.row },
  sectionTitle: { color: _.colorTinygrailPlain },
  sectionRank: {
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  big: {
    color: _.colorTinygrailPlain,
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  desc: { color: _.select(...COLOR_SECONDARY) },
  secondary: { color: _.select(...COLOR_SECONDARY) },
  parts: {
    gap: SPACE.inline,
    paddingTop: SPACE.row,
    borderTopWidth: _.hairlineWidth,
    borderTopColor: _.select(...COLOR_LINE)
  },
  partWrap: { gap: SPACE.inline },
  partRow: { ...flexStyle({ justify: 'between' }), minHeight: CONTROL.regular, gap: SPACE.row },
  partLabel: { ...flexStyle(), flex: 1, minWidth: 0, gap: SPACE.row },
  partName: { flexShrink: 1, color: _.colorTinygrailPlain },
  partSummaryWrap: { ...flexStyle(), flexShrink: 0, gap: SPACE.row },
  partSummary: {
    flexShrink: 1,
    color: _.colorTinygrailPlain,
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  iconSlot: { width: ICON.md, height: ICON.md },
  expandBody: {
    gap: SPACE.row,
    paddingTop: SPACE.row,
    paddingBottom: SPACE.row,
    borderTopWidth: _.hairlineWidth,
    borderTopColor: _.select(...COLOR_LINE)
  },
  fundRow: { ...flexStyle({ justify: 'between' }), gap: SPACE.row },
  fundValue: {
    flexShrink: 0,
    color: _.colorTinygrailPlain,
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  taxStrip: {
    ...flexStyle(),
    gap: SPACE.block,
    paddingTop: SPACE.row,
    borderTopWidth: _.hairlineWidth,
    borderTopColor: _.select(...COLOR_LINE)
  },
  taxItem: { flex: 1, minWidth: 0, gap: SPACE.micro },
  taxDivider: {
    width: _.hairlineWidth,
    height: CONTROL.chip,
    backgroundColor: _.select(...COLOR_LINE)
  },
  taxValue: {
    color: _.colorTinygrailPlain,
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  notice: { color: _.select(...COLOR_ACCENT) },
  actionRow: { ...flexStyle({ justify: 'between' }), gap: SPACE.row },
  chipStart: { alignSelf: 'flex-start' },
  lotsBody: { gap: SPACE.row },
  lotWrap: { gap: SPACE.row },
  lotItem: { gap: SPACE.micro },
  lotHead: { ...flexStyle({ justify: 'between' }), gap: SPACE.row },
  lotName: { flex: 1, minWidth: 0, color: _.colorTinygrailPlain },
  lotValue: {
    flexShrink: 0,
    color: _.colorTinygrailPlain,
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  lotMeta: {
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  pager: { ...flexStyle({ justify: 'between' }), gap: SPACE.row },
  pagerText: {
    flexShrink: 1,
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  footerText: {
    color: _.select(...COLOR_SECONDARY),
    fontVariant: ['tabular-nums'] as ['tabular-nums']
  },
  rulesWrap: { gap: SPACE.block },
  rulesSection: { gap: SPACE.row },
  rulesBody: { gap: SPACE.row },
  rulesTitle: { color: _.colorTinygrailPlain },
  rulesText: { color: _.select(...COLOR_SECONDARY) }
}))
