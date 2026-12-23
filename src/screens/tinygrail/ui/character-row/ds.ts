/*
 * @Author: czy0729
 * @Date: 2026-12-23 12:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 12:58:00
 *
 * 角色条目常量
 */
import { BADGE } from '../theme'

/** 方形头像边长 */
export const AVATAR_SIZE = 48

/** 次行徽标与股息的文字参数 */
export const CAPTION = {
  size: BADGE.size,
  lineHeight: BADGE.lineHeight,
  numberOfLines: 1
} as const

/** 窄屏阈值 */
export const NARROW_WIDTH = 375

/** 星级行最大宽度 */
export const STARS_MAX_WIDTH = {
  wide: 60,
  narrow: 40
} as const

/** 收藏角标 */
export const FAVORITE = {
  width: 14,
  height: 19,
  transform: 'translate(3 3) scale(0.667)',
  base: '#ffdc94',
  light: '#fff1c8',
  ink: '#945126'
} as const

/** 批量选择勾选标记 */
export const CHECK = {
  size: 18,
  color: ['#ffffff', '#391e33']
} as const

/** 拍卖状态 */
export const AUCTION_STATE = {
  AUCTIONING: 0,
  SUCCESS: 1,
  FAILED: 2
} as const

/** 拍卖取消确认文案 */
export const MSG_CONFIRM_CANCEL = '周六取消需要收取手续费，确定取消？'

/** ST 描边位置 */
export const ST_OUTLINE = {
  right: 3,
  borderRadius: 2,
  borderColor: 'rgba(255,255,255,0.58)'
} as const

/** 条目配色 (浅色, 深色) */
export const ROW_COLORS = {
  outline: ['#aabbd1', '#92abc9'],
  gold: ['#e7b960', '#e5bd7b'],
  level: ['#e5a0b0', '#edb4a6'],
  share: ['#87c9a8', '#84c7a8'],
  shareSell: ['#d98ba0', '#c96b86'],
  selected: ['#fff4f7', '#2b263d'],
  shares: { color: ['#126346', '#91e5bc'], backgroundColor: ['#dff5e9', '#1b403a'] },
  starMetric: ['#fff3d9', '#ffce8026'],
  neutralMetric: ['#f0f4fa', '#bdd4fa14'],
  asset: { color: ['#455d86', '#bdd4fa'], backgroundColor: ['#edf3fd', '#253751'] }
} as const
