/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 出牌、交锋与结算时间点（毫秒）
 */
import type { DuelRoundData } from '../../types'

export const DEAL = 150
const STAGGER = 145
const MAX_STAGGER = 720
const SETTLE = 340

export function getTiming(round?: DuelRoundData) {
  const lanes = round
    ? Math.max(
        round.plans[0]?.actions.length || 0,
        round.plans[1]?.actions.length || 0,
        round.lanes.length
      )
    : 0
  const gap = Math.min(STAGGER, MAX_STAGGER / Math.max(1, lanes - 1))
  const impact = Math.max(0, lanes - 1) * gap + DEAL + 100
  return { lanes, gap, impact, end: impact + SETTLE }
}
