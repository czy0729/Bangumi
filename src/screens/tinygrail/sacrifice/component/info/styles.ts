/*
 * @Author: czy0729
 * @Date: 2022-11-11 06:31:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 角色与我的资产概览样式
 */
import { _ } from '@stores'
import { flexStyle } from '@components'
import { COLOR_CARD, COLOR_LINE, COLOR_SECONDARY, FRAME_RADIUS, HERO_GRADIENT, RADIUS, SPACE } from '@tinygrail/ui'

const DAY_GRADIENT = {
  ...HERO_GRADIENT,
  colors: ['#e5edff', '#ffffff', '#fff5de']
} as const

const NIGHT_GRADIENT = {
  ...HERO_GRADIENT,
  colors: ['#202e47', '#19263b', '#383443']
} as const

export function heroGradient() {
  return _.isDark ? NIGHT_GRADIENT : DAY_GRADIENT
}

export const memoStyles = _.memoStyles(() => {
  const narrow = _.window.width < 375
  const line = _.select(...COLOR_LINE)
  const onHero = _.isDark ? '#ffffff' : _.colorTinygrailPlain
  const onHeroGold = _.isDark ? '#ffd6ae' : '#915200'
  const onHeroMuted = _.isDark ? '#cad5e4' : '#596575'
  return {
    card: {
      backgroundColor: _.select(...COLOR_CARD),
      borderRadius: RADIUS.lg,
      overflow: 'hidden'
    },
    hero: {
      padding: SPACE.block,
      overflow: 'hidden',
      gap: SPACE.block
    },
    marketBody: { paddingHorizontal: SPACE.block, paddingBottom: SPACE.block },
    seal: { position: 'absolute', right: -68, top: -56, opacity: _.isDark ? 0.18 : 0.13 },
    top: { ...flexStyle({ align: 'stretch' }), gap: narrow ? SPACE.row : SPACE.block },
    cover: {
      width: narrow ? 98 : 112,
      height: 150,
      borderRadius: FRAME_RADIUS,
      backgroundColor: '#ffffff12',
      overflow: 'hidden',
      justifyContent: 'center'
    },
    coverImage: { position: 'absolute', top: 0, left: 0 },
    identity: { flex: 1, justifyContent: 'space-between', gap: SPACE.micro },
    links: { gap: 0 },
    nameRow: { ...flexStyle(), gap: SPACE.micro },
    name: { color: onHero, flexShrink: 1 },
    meta: {
      ...flexStyle({ wrap: 'wrap' }),
      columnGap: SPACE.inline,
      rowGap: SPACE.micro
    },
    badge: { flexShrink: 0 },
    level: { color: onHeroGold, flexShrink: 0 },
    silver: { color: onHeroMuted },
    gold: { color: onHeroGold, fontVariant: ['tabular-nums'] },
    value: { color: onHero, fontVariant: ['tabular-nums'] },
    link: { flexShrink: 1, maxWidth: '100%' },
    assets: { ...flexStyle({ align: 'stretch' }), gap: SPACE.row, marginTop: SPACE.inline },
    asset: { flex: 1, gap: 0 },
    temple: {
      ...flexStyle({ justify: 'between', wrap: 'wrap' }),
      columnGap: SPACE.block,
      rowGap: SPACE.inline,
      borderTopWidth: _.hairlineWidth,
      borderColor: _.isDark ? '#ffffff29' : '#ad874c38',
      paddingTop: SPACE.block
    },
    assetBar: { flexGrow: 1, flexBasis: 104, maxWidth: 196 },
    market: {
      ...flexStyle({ wrap: 'wrap' }),
      columnGap: SPACE.block,
      rowGap: SPACE.inline,
      paddingTop: SPACE.block
    },
    priceRow: { ...flexStyle(), gap: SPACE.inline },
    price: { gap: SPACE.micro },
    quote: { ...flexStyle(), flex: 1, minWidth: 186, gap: SPACE.inline },
    metric: { flex: 1, gap: SPACE.inline },
    rule: { width: _.hairlineWidth, height: 24, backgroundColor: line },
    secondary: { color: _.select(...COLOR_SECONDARY) },
    number: { fontVariant: ['tabular-nums'] }
  }
})
