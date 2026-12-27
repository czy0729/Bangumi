/*
 * @Author: czy0729
 * @Date: 2026-12-22 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 17:00:00
 *
 * 小圣杯页面与主卡共享样式
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import {
  BADGE,
  COLOR_CARD,
  COLOR_HERO_GOLD,
  COLOR_HERO_SILVER,
  HERO_BLUE_GRADIENT,
  HERO_CARD_GRADIENT,
  HERO_GRADIENT,
  HERO_RAINBOW_GRADIENT,
  PAGE_BG,
  RADIUS,
  SPACE
} from './theme'

import type { TextStyle, ViewStyle } from 'react-native'

/** 徽标公共盒样式 */
export function badgeBaseStyle(): TextStyle {
  return {
    flexShrink: 1,
    paddingHorizontal: BADGE.paddingHorizontal,
    overflow: 'hidden',
    fontVariant: ['tabular-nums']
  }
}

/** 页面灰衬底色 (唯一取色来源 PAGE_BG) */
export function pageBgColor() {
  return _.select(...PAGE_BG)
}

/** 首页封面与总览主卡渐变 */
export function heroGradient(refine: number = 0) {
  const palette = refine >= 25 ? HERO_RAINBOW_GRADIENT : HERO_CARD_GRADIENT
  return { ...HERO_GRADIENT, colors: _.isDark ? palette.dark : palette.light }
}

/** 番市首富主卡蓝色横向渐变 */
export function heroBlueGradient() {
  return {
    ...HERO_GRADIENT,
    colors: _.isDark ? HERO_BLUE_GRADIENT.dark : HERO_BLUE_GRADIENT.light,
    end: { x: 1, y: 0 }
  }
}

/** 卡片底色、圆角与裁切 */
export function cardStyle(): ViewStyle {
  return {
    backgroundColor: _.select(...COLOR_CARD),
    borderRadius: RADIUS.lg,
    overflow: 'hidden'
  }
}

/** 页面滚动容器与内容列 */
export function pageStyles(): { scroll: ViewStyle; section: ViewStyle } {
  return {
    scroll: { flex: 1, backgroundColor: pageBgColor() },
    section: {
      width: '100%',
      maxWidth: 600,
      alignSelf: 'center',
      paddingHorizontal: _.window.width < 360 ? SPACE.block : SPACE.page,
      paddingTop: _.window.height < 720 ? SPACE.row : SPACE.block
    }
  }
}

/** 深底主卡文字与资产行 */
export function heroStyles(): {
  assets: ViewStyle
  asset: ViewStyle
  silver: TextStyle
  gold: TextStyle
  money: TextStyle
  value: TextStyle
  number: TextStyle
} {
  const onHero = _.isDark ? '#ffffff' : _.colorTinygrailPlain
  return {
    assets: { ...flexStyle({ align: 'stretch' }), gap: SPACE.row, marginTop: SPACE.inline },
    asset: { flex: 1, gap: 0 },
    silver: { color: _.select(...COLOR_HERO_SILVER) },
    gold: { color: _.select(...COLOR_HERO_GOLD), fontVariant: ['tabular-nums'] },
    money: { color: _.colorTinygrailPlain, fontVariant: ['tabular-nums'] },
    value: { color: onHero, fontVariant: ['tabular-nums'] },
    number: { fontVariant: ['tabular-nums'] }
  }
}
