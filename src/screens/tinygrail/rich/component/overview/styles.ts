/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 01:35:00
 *
 * 番市首富个人总览样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import {
  COLOR_SECONDARY,
  NARROW_WIDTH,
  RADIUS,
  SPACE,
  cardStyle,
  heroStyles
} from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const narrow = _.window.width < NARROW_WIDTH
  const { silver, value } = heroStyles()
  return {
    silver,
    value,
    wrap: {
      paddingHorizontal: narrow ? SPACE.block : SPACE.page,
      paddingTop: SPACE.page
    },
    card: cardStyle(),
    hero: {
      padding: narrow ? SPACE.block : SPACE.page,
      gap: SPACE.row
    },
    head: { ...flexStyle({ justify: 'between' }), gap: SPACE.row },
    identity: { flex: 1, minWidth: 0 },
    name: { color: value.color },
    link: { ...flexStyle(), flexShrink: 0 },
    totalRow: { ...flexStyle({ justify: 'between', align: 'baseline' }), gap: SPACE.row },
    total: {
      flex: 1,
      minWidth: 0,
      color: value.color,
      fontVariant: ['tabular-nums'] as ['tabular-nums']
    },
    rankLine: { ...flexStyle(), flexShrink: 0, gap: SPACE.inline },
    marketBody: {
      paddingHorizontal: narrow ? SPACE.block : SPACE.page,
      paddingTop: SPACE.block,
      paddingBottom: narrow ? SPACE.block : SPACE.page,
      gap: SPACE.row
    },
    caption: { color: _.select(...COLOR_SECONDARY) },
    metrics: { ...flexStyle(), gap: SPACE.row, marginTop: SPACE.micro },
    metric: { flex: 1, minWidth: 0, gap: SPACE.micro },
    metricLabel: { ...flexStyle(), gap: SPACE.inline },
    metricValue: { fontVariant: ['tabular-nums'] as ['tabular-nums'] },
    loginWrap: {
      paddingHorizontal: narrow ? SPACE.block : SPACE.page,
      paddingTop: SPACE.page
    },
    loginBox: {
      ...cardStyle(),
      padding: SPACE.block,
      borderRadius: RADIUS.lg
    },
    loginText: { color: _.select(...COLOR_SECONDARY) }
  }
})
