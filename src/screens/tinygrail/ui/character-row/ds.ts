/*
 * @Author: czy0729
 * @Date: 2026-12-23 12:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:40:00
 *
 * 角色条目常量
 */
import { COLOR_BADGE, COLOR_SELECTED } from '../theme'

/** 拍卖状态 */
export const AUCTION_STATE = {
  AUCTIONING: 0,
  SUCCESS: 1,
  FAILED: 2
} as const

/** 拍卖取消确认文案 */
export const MSG_CONFIRM_CANCEL = '周六取消需要收取手续费，确定取消？'

/** 指标徽标与星级槽固定高度 */
export const ROW_METRIC_HEIGHT = 16

/** 涨跌幅占位最小宽度 */
export const FLUCTUATION_MIN_WIDTH = 54

/** 价格列相对内容区右缘的内缩量 */
export const PRICE_RIGHT_INSET = 14

/** 菜单图标到行右缘的视觉间距 */
export const MENU_VISUAL_GAP = 12

/** 状态图标水平视觉校正 */
export const GEMS_OFFSET_X = 3

/** 股息双值分隔条尺寸 */
export const DIVIDEND_DIVIDER = {
  width: 2,
  height: 8,
  borderRadius: 1
} as const

/** 条目配色 (浅色, 深色) */
export const ROW_COLORS = {
  outline: ['#aabbd1', '#92abc9'],
  gold: ['#e7b960', '#e5bd7b'],
  level: ['#e5a0b0', '#edb4a6'],
  share: ['#87c9a8', '#84c7a8'],
  shareSell: ['#d98ba0', '#c96b86'],
  selected: COLOR_SELECTED,
  shares: COLOR_BADGE.share,
  starMetric: COLOR_BADGE.gold.backgroundColor,
  neutralMetric: COLOR_BADGE.neutral.backgroundColor,
  asset: COLOR_BADGE.asset
} as const
