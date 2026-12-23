/*
 * @Author: czy0729
 * @Date: 2026-12-23 12:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:59:00
 *
 * 角色条目样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { BADGE, COLOR_ACCENT, COLOR_SECONDARY, ROW_LINE_MIN_HEIGHT, SPACE } from '../theme'
import { ROW_COLORS } from './ds'

export const memoStyles = _.memoStyles(() => {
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
    sortValue: { ...badge, flexShrink: 0 },
    quantity: { flexShrink: 1, minWidth: 0 },
    price: { ...numbers, color: _.colorTinygrailPlain },
    priceWrap: { ...flexStyle({ align: 'center' }), minHeight: ROW_LINE_MIN_HEIGHT },
    status: { marginRight: -SPACE.row },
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
    auctioning: { ...badge, color: gold, backgroundColor: _.select(...ROW_COLORS.starMetric) },
    success: { ...badge, color: _.colorBid, backgroundColor: _.colorDepthBid },
    failed: { ...badge, color: _.colorAsk, backgroundColor: _.colorDepthAsk }
  }
})
