/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:45:14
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

/** 数值徽标统一尺寸 (与角色排名一致) */
export const BADGE = {
  size: 9,
  lineHeight: 13,
  minWidth: 16,
  paddingHorizontal: SPACE.inline,
  borderRadius: 5,
  iconSize: 10
} as const

/** 徽标内文字排版参数 */
export const BADGE_CAPTION = {
  size: BADGE.size,
  lineHeight: BADGE.lineHeight,
  numberOfLines: 1
} as const

/** 导航与卡片计数徽标尺寸 */
export const COUNT_BADGE = {
  size: 11,
  lineHeight: 13,
  minWidth: 20,
  offsetTop: 1
} as const

/** 列表窄屏断点 */
export const NARROW_WIDTH = 375

/** 列表行头像与单行槽高度 */
export const ROW_AVATAR_SIZE = 48
export const ROW_LINE_MIN_HEIGHT = ROW_AVATAR_SIZE / 2

/** 数量滑条下方的说明与数值 */
export const SLIDER_CAPTION = { size: 12, lineHeight: 18 } as const

/** 图标占位尺寸 */
export const ICON = {
  xs: 14,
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

/** 主卡次级文字色 (浅色, 深色) */
export const COLOR_HERO_SILVER = ['#596575', '#cad5e4'] as const

/** 操作强调色 (浅色, 深色) */
export const COLOR_ACCENT = ['#915200', '#ffce80'] as const

/** 首页主卡金色 (浅色, 深色) */
export const COLOR_HERO_GOLD = ['#915200', '#ffd6ae'] as const

/** 首页总资产、光环与播放控件 */
export const COLOR_HERO_ACCENT = ['#46566a', COLOR_HERO_GOLD[1]] as const

/** 金沙颗粒色 (浅色, 深色) */
export const COLOR_HERO_SAND = ['#a26a22', '#ffd6ae'] as const

/** 分割线色 (浅色, 深色) */
export const COLOR_LINE = ['#dfe4eb', '#2a3a53'] as const

/** 输入框底色 (浅色, 深色) */
export const COLOR_FIELD = ['#ffffff', '#0e1929'] as const

/** 表单浅底 (浅色, 深色) */
export const COLOR_WASH = ['#f0f3f8', '#0e1929'] as const

/** 导航选中标记色 (浅色, 深色) */
export const COLOR_TAB = ['#c45178', '#f5a9bf'] as const

/** 页面灰衬底色对 (白天 / 夜间) */
export const PAGE_BG = ['#e9edf3', '#0e1924'] as const

/** 圣殿封面未加载 / 缺图托底色 (浅色, 深色) */
export const COLOR_TEMPLE_PLACEHOLDER = ['#ffffff', '#22314a'] as const

/** 圣殿封面深色骨架扫光色 (同色系低对比, 不用全局亮灰高光) */
export const TEMPLE_COVER_SHIMMER_DARK: [string, string, string] = ['#22314a', '#2e4263', '#22314a']

/** 圣殿封面底部暗渐变遮罩 (日夜同色) */
export const COVER_SHADE_GRADIENT = ['#101b3200', '#101b32dc'] as const

/** 封面遮罩文字色 */
export const COVER_SHADE_TEXT = '#ffffff'

/** 卡片底色 (浅色, 深色) */
export const COLOR_CARD = ['#ffffff', '#162234'] as const

/** 首页菜单卡片底色 (浅色, 深色) */
export const COLOR_MENU_CARD = ['rgba(255, 255, 255, 0.86)', 'rgba(22, 34, 52, 0.9)'] as const

/** 首页菜单卡片阴影色 (浅色, 深色) */
export const COLOR_MENU_SHADOW = ['#1f3b6d', '#000000'] as const

/** 批量选择行底色 (浅色, 深色) */
export const COLOR_SELECTED = ['#fff4f7', '#2b263d'] as const

/** 用户在线状态：活跃绿 / 预警橙 / 离线灰 / 徽标遮罩色 (浅色, 深色) */
export const COLOR_USER_STATUS = {
  success: ['#31a38b', '#60d2b1'],
  warning: ['#ce8c2e', '#ffbd61'],
  disabled: COLOR_SECONDARY,
  mask: COLOR_CARD
} as const

/** 升级进度条暖金配色 (浅色, 深色) */
export const COLOR_UPGRADE = {
  body: ['#f6be4a', '#f6be4a'],
  tip: ['#fbd778', '#fbd778'],
  diamond: ['#ffffff', '#ffffff'],
  opacity: 0.28
} as const

/** 页头右上角图标按钮尺寸与字形视觉补偿 */
export const HEADER_ICON = {
  size: 20,
  touchHeight: CONTROL.touch,
  /** 按钮单侧水平内边距, 相邻图标净距为 16 (SPACE.page) */
  paddingHorizontal: SPACE.row,
  /** 末位按钮追加右外边距, 使最右图标距屏右为 16 */
  trailingGap: SPACE.micro,
  /** 同名义 size 下字形墨迹差异补偿: 偏小轮廓放大、实心方块收小 */
  sizes: {
    sacrifice: 22,
    kline: 22,
    deal: 22,
    starLogs: 18,
    'md-grid-view': 18,
    'md-menu': 21,
    'md-menu-open': 21,
    'md-person-outline': 21,
    'md-info-outline': 21,
    'md-refresh': 19,
    'md-more-horiz': 22,
    'md-more-vert': 22,
    'md-radio-button-on': 16
  } as Record<string, number>
} as const

/** 资金色块填充色 (浅色, 深色) */
export const COLOR_FUND_BAR = ['#f6be4a', '#f6be4a'] as const

/** 规范板块色 (浅色, 深色同色): 献祭琥珀金 / 通天塔星辰蓝 / 精炼水晶紫 / 道具翡翠绿 / 竞拍珊瑚红 */
export const COLOR_SECTION = {
  amber: ['#f6be4a', '#f6be4a'],
  blue: ['#5b9ef8', '#5b9ef8'],
  violet: ['#a985f5', '#a985f5'],
  jade: ['#34c3a5', '#34c3a5'],
  coral: ['#f28d80', '#f28d80']
} as const

/** 精炼操作与选中态 (浅色, 深色) */
export const COLOR_REFINE = ['#6945b5', COLOR_SECTION.violet[1]] as const

/** 精炼风险提示 (浅色, 深色) */
export const COLOR_REFINE_WARNING = ['#a12e40', '#ffacb6'] as const

/** 等级背景固定色值 (其余档位取主题 bid/primary/warning/main/ask) */
export const LEVEL_FIXED_BG = {
  zero: '#aaa',
  three: '#ffdc51'
} as const

/** 数值徽标配色 (浅色, 深色) */
export const COLOR_BADGE = {
  neutral: { color: COLOR_SECONDARY, backgroundColor: ['#f0f4fa', '#bdd4fa14'] },
  gold: { color: COLOR_ACCENT, backgroundColor: ['#fff3d9', '#ffce8026'] },
  blue: { color: ['#2a72f1', '#64bef5'], backgroundColor: ['#eaf3ff', '#64bef51f'] },
  share: { color: ['#126346', '#91e5bc'], backgroundColor: ['#dff5e9', '#1b403a'] },
  asset: { color: ['#455d86', '#bdd4fa'], backgroundColor: ['#edf3fd', '#253751'] }
} as const

/** 白天筛选选中态 */
export const FILTER_ACTIVE = {
  borderColor: '#01ad91',
  backgroundColor: COLOR_BADGE.share.backgroundColor[0],
  color: COLOR_BADGE.share.color[0]
} as const

/** 批量选择勾选记号色 (浅色, 深色) */
export const COLOR_CHECK = ['#ffffff', '#0e1929'] as const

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
  light: ['#dde7fd', '#fafbff', '#fdf1d9'],
  dark: ['#202e47', '#19263b', '#383443']
} as const

/** 番市首富主卡蓝色横向渐变 (浅色, 深色同蓝系) */
export const HERO_BLUE_GRADIENT = {
  light: ['#dde7fd', '#eaf3ff'],
  dark: ['#202e47', '#24384c']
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

/** 精炼按钮浅紫渐变与印章 */
export const REFINE_GRADIENT = {
  light: ['#ece2ff', '#c5a7f7'],
  dark: ['#ded0fa', '#c1a7f2'],
  ink: '#513674'
} as const

/** 契约印章配色 */
export const SEAL_COLOR = {
  ink: '#714051',
  light: '#fff5d8'
} as const
