/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:30:00
 *
 * 圣殿对战胜率榜统计
 */
import { summarizeDuelRecords } from './record'
import { DUEL_RANKING_MIN_GAMES } from './ds'

import type { DuelOnlineRecord, DuelRankingHero, DuelRankingRow } from '../types'

/** 胜率格式化 */
export function formatDuelRate(rate: number) {
  return `${((Number(rate) || 0) * 100).toFixed(1)}%`
}

/** 按胜率、场次、平局数排序并标记上榜资格 */
export function rankDuelRows<T extends DuelRankingRow>(rows: T[]) {
  return rows
    .map(row => {
      const games = row.wins + row.draws + row.losses
      return {
        ...row,
        games,
        rate: games ? row.wins / games : 0,
        qualified: games >= DUEL_RANKING_MIN_GAMES
      }
    })
    .sort(
      (a, b) =>
        Number(b.qualified) - Number(a.qualified) ||
        b.rate - a.rate ||
        b.games - a.games ||
        b.draws - a.draws ||
        (a.player?.Nickname || a.hero?.Name || '').localeCompare(
          b.player?.Nickname || b.hero?.Name || '',
          'zh-CN'
        )
    )
}

/** 从账号对局记录统计主将胜率 */
export function getDuelHeroStandings(records: DuelOnlineRecord[]) {
  const groups = new Map<string | number, DuelOnlineRecord[]>()
  for (const record of records) {
    const key = record.sides?.[0]?.Id ?? 'rookie'
    const list = groups.get(key)
    if (list) list.push(record)
    else groups.set(key, [record])
  }
  const rows: DuelRankingRow[] = []
  groups.forEach(games => {
    const hero: DuelRankingHero = games[0].sides?.[0]
    if (hero) rows.push({ hero, ...summarizeDuelRecords(games) })
  })
  return rankDuelRows(rows)
}
