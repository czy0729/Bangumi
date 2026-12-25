/*
 * @Author: czy0729
 * @Date: 2026-12-23 12:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 14:35:00
 *
 * 角色条目样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { quoteStyles } from '../quote'
import {
  BADGE,
  COLOR_ACCENT,
  COLOR_SECONDARY,
  NARROW_WIDTH,
  ROW_LINE_MIN_HEIGHT,
  SPACE
} from '../theme'
import {
  FLUCTUATION_MIN_WIDTH,
  GEMS_OFFSET_X,
  MENU_VISUAL_GAP,
  PRICE_RIGHT_INSET,
  ROW_COLORS,
  ROW_METRIC_HEIGHT
} from './ds'

export const memoStyles = _.memoStyles(() => {
  const muted = _.select(...COLOR_SECONDARY)
  const gold = _.select(...COLOR_ACCENT)
  const numbers = { fontVariant: ['tabular-nums'] as ['tabular-nums'] }
  const badge = {
    flexShrink: 1,
    height: ROW_METRIC_HEIGHT,
    lineHeight: ROW_METRIC_HEIGHT,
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
  const narrow = _.window.width < NARROW_WIDTH
  const contentGap = narrow ? SPACE.row : SPACE.block
  // 菜单槽占位与图标视觉间距, 用于对齐价格/涨跌幅列右缘
  const quoteRightOffset = contentGap + MENU_VISUAL_GAP
  return {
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
    stOutline: {
      ...outline,
      borderColor: _.isDark && !_.isWeb ? _.colorAsk : 'rgba(255,255,255,0.58)'
    },
    crown: { ...badge, flexShrink: 0, marginLeft: SPACE.inline, color: gold },
    crownCompact: { marginLeft: 0, paddingHorizontal: 0 },
    sortValue: { ...badge, flexShrink: 0 },
    sortMetric: {
      flexShrink: 0,
      height: ROW_METRIC_HEIGHT,
      paddingHorizontal: BADGE.paddingHorizontal,
      borderRadius: BADGE.borderRadius,
      overflow: 'hidden',
      gap: SPACE.micro
    },
    sortMetricText: { ...numbers, lineHeight: ROW_METRIC_HEIGHT },
    quantity: { flexShrink: 1, minWidth: 0 },
    price: { ...numbers, color: _.colorTinygrailPlain },
    priceSlot: { alignItems: 'flex-end', marginRight: contentGap - PRICE_RIGHT_INSET },
    priceWrap: { ...flexStyle({ align: 'center' }), minHeight: ROW_LINE_MIN_HEIGHT },
    statusGroup: { ...flexStyle({ align: 'center' }) },
    fluctuationBox: { minWidth: FLUCTUATION_MIN_WIDTH, alignItems: 'flex-end' },
    fluctuation: { ...badge, flexShrink: 0 },
    ...quoteStyles(),
    gemsSlot: {
      ...flexStyle({ justify: 'center' }),
      width: quoteRightOffset + SPACE.row,
      marginRight: -SPACE.row
    },
    gems: { transform: [{ translateX: GEMS_OFFSET_X }] },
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
    starMetricLabel: { color: gold },
    neutralMetric: { color: muted, backgroundColor: _.select(...ROW_COLORS.neutralMetric) },
    neutralMetricLabel: { color: muted },
    asset: {
      ...badge,
      color: _.select(...ROW_COLORS.asset.color),
      backgroundColor: _.select(...ROW_COLORS.asset.backgroundColor)
    },
    starsBox: {
      flex: 1,
      minWidth: 0,
      height: ROW_METRIC_HEIGHT,
      justifyContent: 'center',
      overflow: 'hidden'
    },
    dividendGroup: { ...flexStyle({ align: 'center' }), flexShrink: 1, gap: SPACE.inline },
    dividendValue: { ...numbers, flexShrink: 1, color: muted },
    dividendSub: { ...numbers, flexShrink: 1, color: muted },
    auctioning: { ...badge, color: gold, backgroundColor: _.select(...ROW_COLORS.starMetric) },
    success: { ...badge, color: _.colorBid, backgroundColor: _.colorDepthBid },
    failed: { ...badge, color: _.colorAsk, backgroundColor: _.colorDepthAsk }
  }
})
