/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战工具常量
 */

/** 本地存档键 */
export const DUEL_HISTORY_KEY = '@tinygrail/duel/history'

/** 本地存档最多保留条数 */
export const DUEL_HISTORY_MAX = 30

/** 上榜最少场次 */
export const DUEL_RANKING_MIN_GAMES = 5

/** 排行榜每页条数 */
export const DUEL_RANKING_PAGE_SIZE = 30

/** 排行榜可选天数 */
export const DUEL_RANKING_DAYS = [7, 1, 30]

/** 排行榜可选操作模式 */
export const DUEL_RANKING_MODES = ['', '手动', '托管', '混合']

/** 招式名称 */
export const MOVE_LABELS = ['出售', '融资', '充能']

/** 招式说明 */
export const MOVE_INFO = [
  { label: '出售', hint: '攻击' },
  { label: '融资', hint: '破盾' },
  { label: '充能', hint: '回复' },
  { label: '保留', hint: '下轮追加' }
]
