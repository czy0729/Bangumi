/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战本地存档与战绩统计
 */
import { date, getStorage, setStorage } from '@utils'
import { DUEL_HISTORY_KEY, DUEL_HISTORY_MAX } from './ds'

import type { DuelHero, DuelRecord, DuelResult } from '../types'

/** 上次选择的出战圣殿存档键 */
function duelHeroKey(playerId: number) {
  return `@tinygrail/duel/hero/${playerId}`
}

/** 保存上次选择的出战圣殿 */
export function saveDuelHero(playerId: number, heroId: number) {
  if (playerId && heroId) return setStorage(duelHeroKey(playerId), heroId)
}

/** 读取上次选择的出战圣殿，未完成对局优先使用服务端圣殿 */
export async function loadDuelHero(playerId: number, heroes: DuelHero[], serverHeroId?: number) {
  if (!heroes.length) return null
  if (serverHeroId) {
    const serverHero = heroes.find(item => item.Id === serverHeroId)
    if (serverHero) return serverHero
  }
  const savedId = playerId && (await getStorage<number>(duelHeroKey(playerId)))
  if (savedId) {
    const savedHero = heroes.find(item => item.Id === savedId)
    if (savedHero) return savedHero
  }
  return heroes[0]
}

/** 读取本地对战记录 */
export async function loadDuelHistory(): Promise<DuelRecord[]> {
  const data = await getStorage<DuelRecord[]>(DUEL_HISTORY_KEY)
  return Array.isArray(data) ? data : []
}

/** 保存本地对战记录（只保留最近 N 条） */
export async function saveDuelRecord(record: DuelRecord): Promise<DuelRecord[]> {
  const prev = await loadDuelHistory()
  const next = [record, ...prev].slice(0, DUEL_HISTORY_MAX)
  await setStorage(DUEL_HISTORY_KEY, next)
  return next
}

/** 对局结果数值转页面结果 */
export function getDuelOutcomeResult(outcome: number): DuelResult {
  if (outcome > 0) return 'win'
  if (outcome < 0) return 'lose'
  return 'draw'
}

/** 对局记录时间格式化 */
export function formatDuelRecordTime(time: number) {
  return date('m-d H:i', Math.floor(time / 1000))
}

/** 北京时间自然日序号 */
export function getDuelDayNumber(time: number) {
  return Math.floor((time + 8 * 3600000) / 86400000)
}

/** 按最近天数筛选对战记录 */
export function filterDuelRecordsByDays<T extends { time: number }>(
  records: T[],
  days: number,
  now: number = Date.now()
) {
  const end = getDuelDayNumber(now)
  return records.filter(record => {
    const age = end - getDuelDayNumber(record.time)
    return age >= 0 && (!days || age < days)
  })
}

/** 汇总胜平负 */
export function summarizeDuelRecords(records: { outcome: number }[]) {
  let wins = 0
  let draws = 0
  for (const record of records) {
    if (record.outcome > 0) wins += 1
    else if (record.outcome === 0) draws += 1
  }
  const games = records.length
  return {
    games,
    wins,
    draws,
    losses: games - wins - draws,
    rate: games ? wins / games : 0
  }
}
