/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 小圣杯 UI 设计常量
 */

/** 语义间距 (4pt 栅格) */
export const SPACE = {
  micro: 2,
  inline: 4,
  row: 8,
  block: 12,
  page: 16,
  wide: 24,
  huge: 32
} as const

/** 语义圆角 */
export const RADIUS = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999
} as const

/** 语义控件尺寸 */
export const CONTROL = {
  chip: 32,
  small: 36,
  regular: 40,
  touch: 44,
  field: 46,
  hero: 50
} as const

/** 数量滑条下方的说明与数值 */
export const SLIDER_CAPTION = { size: 12, lineHeight: 18 } as const

/** 图标占位尺寸 */
export const ICON = {
  sm: 16,
  md: 18,
  lg: 20,
  xl: 22
} as const

/** 圣殿封面边框厚度 */
export const FRAME = 2.5

/** 圣殿封面圆角 */
export const FRAME_RADIUS = 16

/** 辅助文字色 (浅色, 深色) */
export const COLOR_SECONDARY = ['#596575', '#a6b4c9'] as const

/** 操作强调色 (浅色, 深色) */
export const COLOR_ACCENT = ['#915200', '#ffce80'] as const

/** 分割线色 (浅色, 深色) */
export const COLOR_LINE = ['#dfe4eb', '#2a3a53'] as const

/** 输入框底色 (浅色, 深色) */
export const COLOR_FIELD = ['#ffffff', '#0e1929'] as const

/** 表单浅底 (浅色, 深色) */
export const COLOR_WASH = ['#f0f3f8', '#0e1929'] as const

/** 导航选中标记色 (浅色, 深色) */
export const COLOR_TAB = ['#c45178', '#f5a9bf'] as const

/** 卡片底色 (浅色, 深色) */
export const COLOR_CARD = ['#ffffff', '#162234'] as const

/** 装饰切面高光 (颜色, 透明度[浅色, 深色]) */
export const FACET = { color: '#ffffff', opacity: [0.28, 0.2] } as const

export const HERO_GRADIENT = {
  colors: ['#202e47', '#19263b', '#24384c'],
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
  hue: false
} as const

/** 圣殿外框虹彩色带 */
export const RAINBOW = ['#bfefff', '#fffdf2', '#c4abff', '#ffceda', '#fff6c0', '#92e9ef'] as const

/** 首页封面与总览主卡渐变 (浅色, 深色) */
export const HERO_CARD_GRADIENT = {
  light: ['#e5edff', '#ffffff', '#fff5de'],
  dark: ['#202e47', '#19263b', '#383443']
} as const

/** 精炼 25 及以上主卡虹彩渐变 (浅色, 深色) */
export const HERO_RAINBOW_GRADIENT = {
  light: [...RAINBOW.map(color => `${color}99`)],
  dark: ['#17465b', '#293e68', '#493576', '#633453', '#534044', '#185052']
} as const

/** 契约按钮珐琅渐变 */
export const ENAMEL_GRADIENT = {
  light: ['#ffe0a1', '#f5b66f'],
  dark: ['#f6d4b3', '#efbc82']
} as const

/** 契约印章配色 */
export const SEAL_COLOR = {
  ink: '#714051',
  light: '#fff5d8'
} as const
