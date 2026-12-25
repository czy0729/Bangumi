/*
 * @Author: czy0729
 * @Date: 2026-12-23 23:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 12:00:00
 *
 * 数值徽标样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { quoteStyles } from '../quote'
import { BADGE, COLOR_BADGE, SPACE } from '../theme'
import { badgeBaseStyle } from '../surface'

export const memoStyles = _.memoStyles(() => {
  const danger = quoteStyles().danger
  return {
    badge: { ...badgeBaseStyle(), borderRadius: BADGE.borderRadius },
    pill: {
      flexShrink: 1,
      paddingHorizontal: BADGE.paddingHorizontal,
      overflow: 'hidden',
      borderRadius: BADGE.borderRadius
    },
    group: { ...flexStyle({ align: 'center' }), flexShrink: 1, gap: SPACE.inline },
    label: { flexShrink: 1, fontVariant: ['tabular-nums'] },
    neutral: { color: _.select(...COLOR_BADGE.neutral.color) },
    neutralBg: { backgroundColor: _.select(...COLOR_BADGE.neutral.backgroundColor) },
    gold: { color: _.select(...COLOR_BADGE.gold.color) },
    goldBg: { backgroundColor: _.select(...COLOR_BADGE.gold.backgroundColor) },
    blue: { color: _.select(...COLOR_BADGE.blue.color) },
    blueBg: { backgroundColor: _.select(...COLOR_BADGE.blue.backgroundColor) },
    share: { color: _.select(...COLOR_BADGE.share.color) },
    shareBg: { backgroundColor: _.select(...COLOR_BADGE.share.backgroundColor) },
    asset: { color: _.select(...COLOR_BADGE.asset.color) },
    assetBg: { backgroundColor: _.select(...COLOR_BADGE.asset.backgroundColor) },
    danger: { color: danger.color },
    dangerBg: { backgroundColor: danger.backgroundColor }
  }
})
