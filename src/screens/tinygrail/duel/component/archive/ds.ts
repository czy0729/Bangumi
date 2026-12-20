/*
 * @Author: czy0729
 * @Date: 2026-12-20 16:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 战绩与胜率榜常量
 */
import { DUEL_RANKING_DAYS, DUEL_RANKING_MIN_GAMES, DUEL_RANKING_MODES } from '../../utils'

import type { DuelResult } from '../../types'

/** 档案标签 */
export const TABS = [
  ['temple', '圣殿榜'],
  ['player', '玩家榜'],
  ['history', '我的战绩'],
  ['hero', '主将榜']
] as const

/** 对局结果文案 */
export const RESULTS: Record<DuelResult, string> = {
  win: '胜利',
  lose: '惜败',
  draw: '平局',
  '': '结束'
}

/** 前三名奖牌色 */
export const MEDALS = ['#DDA22E', '#96A5BA', '#C48057']

/** 全服排行规则 */
export const RANKING_RULES = `全服满 ${DUEL_RANKING_MIN_GAMES} 场上榜。保底匹配及电脑防守计榜，每日最多计 3 场免费随机练习，主动挑战不计榜。`

/** 各标签统计说明 */
export const HINTS = {
  temple: RANKING_RULES,
  player: RANKING_RULES,
  history: '统计账号所选时间范围内的对局，包含主动挑战和练习。',
  hero: `按账号所选时间范围内的对局统计，胜率为胜场 ÷ 总场次。满 ${DUEL_RANKING_MIN_GAMES} 场上榜，同胜率优先场次多者。`
}

/** 天数筛选项 */
export const DAYS = DUEL_RANKING_DAYS.map(days => (days === 1 ? '今日' : `最近 ${days} 天`))

/** 操作模式筛选项 */
export const MODES = DUEL_RANKING_MODES.map(mode => mode || '全部操作')
