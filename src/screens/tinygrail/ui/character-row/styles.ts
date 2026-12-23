/*
 * @Author: czy0729
 * @Date: 2026-12-23 12:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 12:58:00
 *
 * 角色条目样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { BADGE, COLOR_ACCENT, COLOR_SECONDARY, COLOR_TAB, RADIUS, SPACE } from '../theme'
import { AVATAR_SIZE, NARROW_WIDTH, ROW_COLORS, ST_OUTLINE } from './ds'

export const memoStyles = _.memoStyles(() => {
  const narrow = _.window.width < NARROW_WIDTH
  const inset = narrow ? SPACE.block : SPACE.page
  const muted = _.select(...COLOR_SECONDARY)
  const gold = _.select(...COLOR_ACCENT)
  const numbers = { fontVariant: ['tabular-nums'] as ['tabular-nums'] }
  const badge = {
    flexShrink: 1,
    paddingHorizontal: BADGE.paddingHorizontal,
    ...numbers,
    borderRadius: BADGE.borderRadius,
    overflow: 'hidden' as const
  }
  const outline = {
    position: 'absolute' as const,
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: 1,
    borderColor: _.select(...ROW_COLORS.outline),
    borderRadius: BADGE.borderRadius
  }
  const goldOutline = { ...outline, borderColor: _.select(...ROW_COLORS.gold) }
  const rankOutline = { ...outline, right: SPACE.inline, borderRadius: BADGE.borderRadius }
  const shareOutline = { ...outline, borderColor: _.select(...ROW_COLORS.share) }
  return {
    row: {
      ...flexStyle({ align: 'start' }),
      gap: narrow ? SPACE.row : SPACE.block,
      paddingHorizontal: inset,
      paddingVertical: SPACE.row,
      backgroundColor: _.colorTinygrailContainer
    },
    selected: { backgroundColor: _.select(...ROW_COLORS.selected) },
    artwork: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: RADIUS.sm },
    bookmark: { position: 'absolute', top: -1, left: SPACE.inline },
    check: {
      ...flexStyle({ justify: 'center' }),
      position: 'absolute',
      right: -3,
      bottom: -3,
      width: 22,
      height: 22,
      backgroundColor: _.colorTinygrailContainer,
      borderWidth: 2,
      borderColor: _.colorTinygrailContainer,
      borderRadius: RADIUS.pill
    },
    checked: { backgroundColor: _.select(...COLOR_TAB) },
    body: { flex: 1, minWidth: 0 },
    line: { ...flexStyle(), minHeight: AVATAR_SIZE / 2 },
    title: { ...flexStyle(), flex: 1, minWidth: 0, marginRight: SPACE.row },
    name: { flexShrink: 1, minWidth: 0 },
    outline,
    goldOutline,
    rankOutline,
    goldRankOutline: { ...rankOutline, borderColor: goldOutline.borderColor },
    levelOutline: { ...outline, borderColor: _.select(...ROW_COLORS.level) },
    shareOutline,
    bidOutline: {
      ...outline,
      borderColor: _.select(
        _.isGreen ? ROW_COLORS.share[0] : ROW_COLORS.shareSell[0],
        _.isGreen ? ROW_COLORS.share[1] : ROW_COLORS.shareSell[1]
      )
    },
    asksOutline: {
      ...outline,
      borderColor: _.select(
        _.isGreen ? ROW_COLORS.shareSell[0] : ROW_COLORS.share[0],
        _.isGreen ? ROW_COLORS.shareSell[1] : ROW_COLORS.share[1]
      )
    },
    level: { marginLeft: SPACE.inline },
    stOutline: { ...outline, ...ST_OUTLINE },
    crown: { ...badge, flexShrink: 0, marginLeft: SPACE.inline, color: gold },
    sortValue: { ...badge, flexShrink: 0 },
    quantity: { flexShrink: 1, minWidth: 0 },
    menu: {
      ...flexStyle({ justify: 'center' }),
      height: AVATAR_SIZE / 2,
      marginRight: -SPACE.block,
      paddingTop: SPACE.inline,
      transform: [{ translateX: SPACE.micro }]
    },
    price: { ...numbers, color: _.colorTinygrailPlain },
    priceWrap: { ...flexStyle({ align: 'center' }), minHeight: AVATAR_SIZE / 2 },
    holdings: { ...flexStyle(), flex: 1, minWidth: 0, gap: SPACE.inline },
    shares: {
      ...badge,
      color: _.select(...ROW_COLORS.shares.color),
      backgroundColor: _.select(...ROW_COLORS.shares.backgroundColor)
    },
    bidShares: {
      ...badge,
      color: _.colorBid,
      backgroundColor: _.colorDepthBid
    },
    askShares: {
      ...badge,
      color: _.colorAsk,
      backgroundColor: _.colorDepthAsk
    },
    emptyShares: { ...badge, color: muted },
    starMetric: { color: gold, backgroundColor: _.select(...ROW_COLORS.starMetric) },
    neutralMetric: { color: muted, backgroundColor: _.select(...ROW_COLORS.neutralMetric) },
    asset: {
      ...badge,
      color: _.select(...ROW_COLORS.asset.color),
      backgroundColor: _.select(...ROW_COLORS.asset.backgroundColor)
    },
    metric: { flexShrink: 1, ...numbers, color: muted },
    status: { marginRight: -SPACE.row },
    auctioning: { ...badge, color: gold, backgroundColor: _.select(...ROW_COLORS.starMetric) },
    success: { ...badge, color: _.colorBid, backgroundColor: _.colorDepthBid },
    failed: { ...badge, color: _.colorAsk, backgroundColor: _.colorDepthAsk },
    secondary: { ...numbers, color: muted },
    details: {
      ...flexStyle({ wrap: 'wrap' }),
      columnGap: SPACE.row,
      rowGap: SPACE.micro,
      paddingTop: SPACE.inline
    }
  }
})
