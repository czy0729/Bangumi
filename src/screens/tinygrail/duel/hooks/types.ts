/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战 hooks 内部类型
 */
import type {
  Bonus,
  DuelFighter,
  DuelHero,
  DuelReceipt,
  DuelResult,
  DuelRoundData,
  DuelState
} from '../types'

import type { useDuelBattle } from './useDuelBattle'
import type { useDuelLobby } from './useDuelLobby'
import type { useDuelSession } from './useDuelSession'

/** 会话可变引用 */
export type DuelRefs = {
  /** 是否请求中 */
  busy: boolean

  /** 当前玩家 Id */
  owner: number

  /** 当前出战圣殿数据 */
  heroData: DuelHero | null

  /** 最近一次服务端对局状态 */
  state: DuelState | null

  /** 是否免费练习 */
  practice: boolean

  /** 当前局数 */
  attempt: number

  /** 当前回合数 */
  roundNo: number

  /** 本次对局已记录回合 */
  recordRounds: DuelRoundData[]

  /** 当前对局结果 */
  result: DuelResult

  /** 我方选手 */
  hero: DuelFighter

  /** 对手选手 */
  enemy: DuelFighter

  /** 本局开始时间 */
  startedAt: number

  /** 页面是否仍挂载 */
  mounted: boolean
}

/** 会话状态与收尾动作 */
export type DuelSession = ReturnType<typeof useDuelSession>

/** 大厅加载与开局动作 */
export type DuelLobbyFlow = ReturnType<typeof useDuelLobby>

/** 出牌与领奖动作 */
export type DuelBattleFlow = ReturnType<typeof useDuelBattle>

/** 记录本地对局参数 */
export type PersistDuelRecordParams = {
  /** 是否免费练习 */
  practiceMode: boolean

  /** 对局结果 */
  resultValue: DuelResult

  /** 结束阶段 */
  statePhase: string

  /** 奖励列表 */
  bonus: Bonus

  /** 费用 */
  fee: number

  /** 保留股数 */
  held: number

  /** 净变化 */
  net: number
}

/** 领奖收尾参数 */
export type FinishDuelPaidParams = {
  /** 对局结果 */
  resultValue: DuelResult

  /** 结束阶段 */
  statePhase: string

  /** 领奖回执 */
  receipt: DuelReceipt | null
}

/** 读取大厅参数 */
export type LoadDuelLobbyOptions = {
  /** 是否保留已展示回合 */
  keepRounds?: boolean
}
