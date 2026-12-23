/*
 * @Author: czy0729
 * @Date: 2026-12-23 23:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:40:00
 *
 * 数值徽标样式
 */
import { _ } from '@stores'
import { quoteStyles } from '../quote'
import { BADGE, COLOR_BADGE } from '../theme'
import { badgeBaseStyle } from '../surface'

export const memoStyles = _.memoStyles(() => ({
  badge: { ...badgeBaseStyle(), borderRadius: BADGE.borderRadius },
  neutral: {
    color: _.select(...COLOR_BADGE.neutral.color),
    backgroundColor: _.select(...COLOR_BADGE.neutral.backgroundColor)
  },
  gold: {
    color: _.select(...COLOR_BADGE.gold.color),
    backgroundColor: _.select(...COLOR_BADGE.gold.backgroundColor)
  },
  blue: {
    color: _.select(...COLOR_BADGE.blue.color),
    backgroundColor: _.select(...COLOR_BADGE.blue.backgroundColor)
  },
  share: {
    color: _.select(...COLOR_BADGE.share.color),
    backgroundColor: _.select(...COLOR_BADGE.share.backgroundColor)
  },
  asset: {
    color: _.select(...COLOR_BADGE.asset.color),
    backgroundColor: _.select(...COLOR_BADGE.asset.backgroundColor)
  },
  danger: quoteStyles().danger
}))
