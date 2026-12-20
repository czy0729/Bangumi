/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战招式克制与回合统计
 */
import type { DuelLaneInfo, DuelRoundPlayer } from '../types'

/** 把接口招式文案转成易懂的克制提示 */
export function getLaneInfo(lane?: string): DuelLaneInfo {
  if (!lane) return { title: '', sub: '', tone: 'muted' }
  if (lane === '出售抢先 +10') {
    return { title: '抢先', sub: '出售克融资', tone: 'ask', from: 0, to: 1 }
  }
  if (lane === '融资穿盾') {
    return { title: '破盾', sub: '融资克充能', tone: 'primary', from: 1, to: 2 }
  }
  if (lane === '充能反击') {
    return { title: '反击', sub: '充能克出售', tone: 'bid', from: 2, to: 0 }
  }
  if (lane === '同招') return { title: '同招', sub: '效果抵消', tone: 'muted' }
  if (lane === '保留') return { title: '保留', sub: '下轮追加', tone: 'muted' }
  if (lane === '追加行动') return { title: '追加', sub: '', tone: 'muted' }
  return { title: lane, sub: '', tone: 'muted' }
}

/** 按双方实际出招决定克制箭头方向（箭头由克制方指向被克方） */
export function getLaneFlow(
  info: DuelLaneInfo,
  mineMove?: number,
  enemyMove?: number
): { left: number; right: number; arrow: '→' | '←'; enemyWins: boolean } | null {
  if (info.from === undefined || info.to === undefined) return null
  if (mineMove === undefined && enemyMove === undefined) return null

  const mineWins =
    mineMove === undefined
      ? enemyMove !== undefined && enemyMove !== info.from
      : mineMove === info.from
  const enemyWins =
    mineMove === undefined
      ? enemyMove === info.from
      : enemyMove === undefined
      ? mineMove === info.to
      : enemyMove === info.from && !mineWins
  const left = mineMove ?? (enemyWins ? info.to : info.from)
  const right = enemyMove ?? (enemyWins ? info.from : info.to)
  return {
    left,
    right,
    arrow: enemyWins ? '←' : '→',
    enemyWins
  }
}

/** 回合统计合并为 4 个易懂指标 */
export function getPlayerSummary(player?: Partial<DuelRoundPlayer>) {
  return {
    attack: (player?.funds ?? 0) + (player?.counter ?? 0),
    heal: player?.heal ?? 0,
    shield: player?.shield ?? 0,
    damage: player?.damage ?? 0
  }
}
