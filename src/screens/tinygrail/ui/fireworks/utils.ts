/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 星之力日志精炼事件
 */
import { MIN_REFINE } from './ds'

import type { RefineHistoryRow, TinygrailStarLogItemRaw } from '@types'

const LOG_WINDOW = 60000

export type FireworksResult = Pick<RefineHistoryRow, 'Outcome' | 'FinalLevel'>
type StarLog = Pick<TinygrailStarLogItemRaw, 'Id' | 'Type' | 'Amount'> &
  Partial<Pick<TinygrailStarLogItemRaw, 'CharacterId' | 'UserId' | 'UserName'>>

export function qualifiesForFireworks(result?: FireworksResult) {
  return (
    !!result && (result.Outcome === 0 || result.Outcome === 1) && result.FinalLevel >= MIN_REFINE
  )
}

export function createRefineTracker() {
  const pending = new Set<{
    characterId: number
    userId: string
    username: string
    levels: number[]
    expires: number
  }>()

  function prune() {
    const now = Date.now()
    for (const entry of pending) {
      if (entry.expires <= now) pending.delete(entry)
    }
  }

  function begin(characterId: number, userId: string, username: string, level: number) {
    prune()
    // 星之力轮询可能先于精炼回执返回。
    const entry = {
      characterId,
      userId,
      username,
      levels: [level + 1, level + 2],
      expires: Infinity
    }
    pending.add(entry)
    return (result?: FireworksResult) => {
      if (!qualifiesForFireworks(result)) {
        pending.delete(entry)
        return
      }
      entry.levels = [result.FinalLevel]
      entry.expires = Date.now() + LOG_WINDOW
    }
  }

  function consume(item: StarLog) {
    prune()
    for (const entry of pending) {
      if (entry.characterId !== item.CharacterId || !entry.levels.includes(item.Amount)) continue
      const sameUser =
        entry.userId && item.UserId
          ? entry.userId === String(item.UserId)
          : !!entry.username && entry.username === item.UserName
      if (!sameUser) continue
      pending.delete(entry)
      return true
    }
    return false
  }

  return { begin, consume }
}

export const localRefines = createRefineTracker()

export function createFireworksTrigger(tracker: typeof localRefines = localRefines) {
  let latestId: number | undefined

  return (items: readonly StarLog[]) => {
    const previous = latestId
    let trigger = false
    for (const item of items) {
      const { Id, Type, Amount } = item
      if (previous !== undefined && Id <= previous) continue
      latestId = Math.max(latestId ?? 0, Id)
      // 精炼成功和失败的 Amount 均为精炼值。
      if ((Type === 3 || Type === 4) && Amount >= MIN_REFINE) {
        if (Type === 3 && tracker.consume(item)) continue
        trigger = true
      }
    }
    return previous !== undefined && trigger
  }
}
