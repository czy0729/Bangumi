/*
 * @Author: czy0729
 * @Date: 2026-12-24 03:14:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 03:14:00
 *
 * 小圣杯服务端精炼契约
 */

/** 精炼模式 */
export type RefineMode =
  /** 普通模式 */
  | 0

  /** 稳固模式 */
  | 1

  /** 极限模式 */
  | 2

/** 精炼结果 */
export type RefineOutcome =
  /** 奇迹 */
  | 0

  /** 成功 */
  | 1

  /** 停滞 */
  | 2

  /** 受损 */
  | 3

  /** 崩坏 */
  | 4

/** 精炼方式选项 */
export type RefineOption = {
  /** 精炼模式 */
  Mode: RefineMode

  /** 消耗费用 */
  Cost: number

  /** 当前概率列表 */
  Odds: number[]

  /** 基础概率列表（未使用） */
  BaseOdds: number[]
}

/** 精炼历史项 */
export type RefineHistoryRow = Pick<RefineOption, 'Mode' | 'Cost'> & {
  /** 记录 Id */
  Id: number | string

  /** 记录时间 */
  LogTime: string

  /** 精炼结果 */
  Outcome: RefineOutcome

  /** 精炼前等级 */
  PreviousLevel: number

  /** 精炼后等级 */
  FinalLevel: number

  /** 概率文本 */
  Odds: string
}

/** 精炼面板 */
export type RefinePanel = {
  /** 当前精炼等级 */
  Refine: number

  /** 历史最高精炼等级 */
  Peak: number

  /** 可用资产 */
  Assets: number

  /** 献祭数 */
  Sacrifices: number

  /** 可用余额 */
  Balance: number

  /** 是否启用旧版风险 */
  Legacy: boolean

  /** 上次结果（-1 为无记录） */
  Previous?: RefineOutcome | -1 | null

  /** 尝试次数 */
  Attempts: number

  /** 累计消耗（未使用） */
  TotalCost: number | string

  /** 报价令牌 */
  Quote: string | number

  /** 可选精炼方式 */
  Options: RefineOption[]

  /** 精炼历史 */
  History: RefineHistoryRow[]
}

/** 精炼请求 */
export type RefineRequest = Pick<RefineOption, 'Mode'> &
  Pick<RefinePanel, 'Quote'> & {
    /** 是否接受旧版风险 */
    AcceptLegacyRisk: boolean
  }

/** 精炼文本响应的可解析信封 */
export type RefinePayload = {
  /** 状态码 */
  State: number

  /** 提示文案 */
  Message?: string

  /** 返回数据 */
  Value?: unknown
}
