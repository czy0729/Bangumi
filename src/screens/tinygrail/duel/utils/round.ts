/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战回合数据转换与胜负判断
 */
import type {
  DuelActionRaw,
  DuelCardAction,
  DuelResult,
  DuelRoundData,
  DuelTurnRaw
} from '../types'

/** 单张出牌原始数据转展示数据 */
function toCardAction(action?: DuelActionRaw | null): DuelCardAction {
  const card = action?.card
  return {
    id: card?.Id || 0,
    name: card?.Name || '',
    icon: card?.Icon || '',
    level: card?.Level || 0,
    specialty: card?.specialty ?? 0,
    bonus: card?.bonus ?? 0,
    move: action?.move ?? 0,
    power: action?.power ?? 0,
    replaced: card?.replaced
      ? {
          name: card.replaced.Name || '',
          icon: card.replaced.Icon || ''
        }
      : null
  }
}

/** 把接口回合结果转成页面展示数据 */
export function buildRound(
  turn?: DuelTurnRaw | null,
  round: number = 0,
  attempt: number = 0
): DuelRoundData | null {
  if (!turn || !Array.isArray(turn.plans) || !Array.isArray(turn.players)) return null

  return {
    round,
    attempt,
    lanes: Array.isArray(turn.lanes) ? turn.lanes : [],
    fatigue: turn.fatigue || 0,
    over: !!turn.over,
    plans: turn.plans.map(plan => ({
      cost: plan?.cost || 0,
      changed: plan?.changed ?? -1,
      actions: (plan?.actions || []).filter(Boolean).map(toCardAction)
    })),
    players: turn.players.map(player => ({
      hp: player?.hp ?? 0,
      max: player?.max ?? 0,
      damage: player?.damage ?? 0,
      shield: player?.shield ?? 0,
      heal: player?.heal ?? 0,
      counter: player?.counter ?? 0,
      funds: player?.funds ?? 0,
      bonus: player?.bonus ?? 0,
      absorbed: player?.absorbed ?? 0,
      barrier: player?.barrier ?? 0
    }))
  }
}

/** 按双方血量判断结果 */
export function getPlayersResult(players?: readonly { hp?: number }[] | null): DuelResult {
  if (!players || players.length < 2) return ''
  const mine = players[0]?.hp ?? 0
  const rival = players[1]?.hp ?? 0
  if (mine === rival) return 'draw'
  return mine > rival ? 'win' : 'lose'
}
