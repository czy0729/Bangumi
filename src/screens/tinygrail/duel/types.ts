/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战页面类型
 */
import type { DuelRecord, DuelState } from '@types'
import type { DUEL_PAGE_STATUS } from './ds'
import type { useTinygrailDuel } from './hooks'

/** 页面 hook 返回值 */
export type Duel = ReturnType<typeof useTinygrailDuel>

/** 对局档案标签 */
export type ArchiveTab = 'temple' | 'player' | 'history' | 'hero'

/** 对战与回放组件参数 */
export type BattleProps = {
  /** 对战数据源 */
  duel: Duel

  /** 回放记录，实时对战时为空 */
  record: DuelRecord | null

  /** 关闭回放或返回上一步 */
  onClose: () => void
}

/** 页面阶段 */
export type DuelPageStatus = typeof DUEL_PAGE_STATUS[keyof typeof DUEL_PAGE_STATUS]

/** 大厅展示状态 */
export type DuelLobbyInfo = {
  /** 今日剩余刮刮乐次数 */
  remaining: number

  /** 当前是否接受对战 */
  accepting: boolean

  /** 当前是否可出售刮刮乐 */
  selling: boolean

  /** 是否已付费 */
  paid: boolean

  /** 账号昵称 */
  playerName: string

  /** 服务端对局阶段 */
  serverPhase: DuelState['phase'] | ''
}


export type {
  DuelResponse,
  DuelResult,
  DuelLaneTone,
  Bonus,
  DuelHero,
  DuelHeroPlayer,
  DuelCard,
  DuelReceiptRow,
  DuelRoundPlay,
  DuelReceipt,
  DuelPlayerRaw,
  DuelPlayer,
  DuelGame,
  DuelState,
  DuelLobby,
  DuelFighter,
  DuelCardAction,
  DuelRoundPlan,
  DuelRoundPlayer,
  DuelRoundData,
  DuelRecord,
  DuelLaneInfo,
  DuelRankingHero,
  DuelRankingPlayer,
  DuelRankingRow,
  DuelRankingResult,
  DuelOnlineRecord,
  DuelActionRaw,
  DuelTurnRaw,
  DuelLotteryRankDetail,
  DuelLotteryRankUser
} from '@types'
