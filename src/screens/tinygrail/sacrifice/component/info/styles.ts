/*
 * @Author: czy0729
 * @Date: 2022-11-11 06:31:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 角色与我的资产概览样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { RAINBOW } from '@tinygrail/_/item-temple/cover/ds'
import {
  COLOR_CARD,
  COLOR_LINE,
  COLOR_SECONDARY,
  FRAME_RADIUS,
  HERO_GRADIENT,
  RADIUS,
  SPACE
} from '@tinygrail/ui'

const DAY_GRADIENT = {
  ...HERO_GRADIENT,
  colors: ['#e5edff', '#ffffff', '#fff5de']
} as const

const NIGHT_GRADIENT = {
  ...HERO_GRADIENT,
  colors: ['#202e47', '#19263b', '#383443']
} as const

/** 顶部圣殿图尺寸 */
export const COVER = {
  narrowWidth: 110,
  width: 126,
  height: 168
} as const

const DAY_RAINBOW = { ...HERO_GRADIENT, colors: RAINBOW.map(color => `${color}99`) }
const NIGHT_RAINBOW = {
  ...HERO_GRADIENT,
  colors: ['#17465b', '#293e68', '#493576', '#633453', '#534044', '#185052']
} as const

export function heroGradient(refine: number = 0) {
  if (refine >= 25) return _.isDark ? NIGHT_RAINBOW : DAY_RAINBOW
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
    seal: { position: 'absolute', right: -108, top: -96, opacity: _.isDark ? 0.18 : 0.13 },
    top: { ...flexStyle({ align: 'stretch' }), gap: narrow ? SPACE.row : SPACE.block },
    cover: {
      width: narrow ? COVER.narrowWidth : COVER.width,
      height: COVER.height,
      borderRadius: FRAME_RADIUS,
      backgroundColor: '#ffffff12',
      overflow: 'hidden',
      justifyContent: 'center'
    },
    coverImage: { position: 'absolute', top: 0, left: 0 },
    identity: { flex: 1, justifyContent: 'space-between', gap: SPACE.inline },
    links: { gap: SPACE.micro },
    titleRow: { ...flexStyle() },
    nameLink: { flex: 1, minWidth: 0 },
    nameRow: { ...flexStyle(), gap: SPACE.micro },
    name: { color: onHero, flexShrink: 1, minWidth: 0 },
    status: { flexShrink: 0, marginRight: -SPACE.row },
    meta: {
      ...flexStyle({ wrap: 'wrap' }),
      columnGap: SPACE.inline,
      rowGap: SPACE.micro
    },
    badge: { flexShrink: 0 },
    silver: { color: onHeroMuted },
    gold: { color: onHeroGold, fontVariant: ['tabular-nums'] },
    value: { color: onHero, fontVariant: ['tabular-nums'] },
    link: { flexShrink: 1, maxWidth: '100%' },
    assets: { ...flexStyle({ align: 'stretch' }), gap: SPACE.row, marginTop: SPACE.inline },
    asset: { flex: 1, gap: 0 },
    temple: {
      ...flexStyle({ justify: 'between' }),
      columnGap: SPACE.block,
      borderTopWidth: _.hairlineWidth,
      borderColor: _.isDark ? '#ffffff29' : '#ad874c38',
      paddingTop: SPACE.block
    },
    assetBar: { flexGrow: 1, flexBasis: 104, flexShrink: 1, maxWidth: 196, minHeight: 25 },
    market: {
      ...flexStyle({ wrap: 'wrap' }),
      columnGap: SPACE.block,
      rowGap: SPACE.inline,
      paddingTop: SPACE.block
    },
    price: { gap: SPACE.inline },
    quote: { ...flexStyle(), flex: 1, minWidth: 186, gap: SPACE.inline },
    metric: { flex: 1, gap: SPACE.inline },
    rule: { width: _.hairlineWidth, height: 24, backgroundColor: line },
    secondary: { color: _.select(...COLOR_SECONDARY) },
    number: { fontVariant: ['tabular-nums'] }
  }
})
