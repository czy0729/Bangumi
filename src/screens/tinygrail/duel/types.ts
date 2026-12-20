/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战页面类型
 */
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

/** 对局结果 */
export type DuelResult = '' | 'win' | 'lose' | 'draw'

/** 招式克制提示色调 */
export type DuelLaneTone = 'muted' | 'ask' | 'primary' | 'bid'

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

/** 接口通用响应包装 */
export type DuelResponse<T> = {
  /** 状态码，0 为成功 */
  State?: number

  /** 错误信息 */
  Message?: string

  /** 响应数据 */
  Value?: T
}

/** 刮刮乐奖励条目 */
export type Bonus = {
  /** 数量 */
  Amount: number

  /** 封面 */
  Cover: string

  /** 当前价格 */
  CurrentPrice: number

  /** 融资价格 */
  FinancePrice: number

  /** 角色 Id */
  Id: number

  /** 等级 */
  Level: number

  /** 名称 */
  Name: string

  /** 汇率 */
  Rate: number

  /** 出售数量 */
  SellAmount: number

  /** 出售价格 */
  SellPrice: number
}[]

/** 圣殿主将 */
export type DuelHero = {
  /** 圣殿 Id */
  Id: number

  /** 圣殿名称 */
  Name: string

  /** 等级 */
  Level: number

  /** 阶位 */
  Tier: number

  /** 精炼度 */
  Refine: number

  /** 资产 */
  Assets: number

  /** 献祭数 */
  Sacrifices: number

  /** 图标 */
  Icon: string

  /** 所属玩家 */
  Player: DuelHeroPlayer

  /** 星之力 */
  StarForces: number
}

/** 圣殿所属玩家 */
export type DuelHeroPlayer = {
  /** 玩家 Id */
  Id: number

  /** 昵称 */
  Nickname: string

  /** 头像 */
  Avatar: string
}

/** 领奖奖励角色 */
export type DuelCard = {
  /** 角色 Id */
  Id: number

  /** 角色名 */
  Name: string

  /** 图标 */
  Icon: string

  /** 等级 */
  Level: number

  /** 是否莲花 */
  Lotus: boolean

  /** 价格 */
  Price: number
}

/** 领奖回执明细行 */
export type DuelReceiptRow = {
  /** 角色 */
  card: DuelCard

  /** 数量明细 */
  amounts: number[]

  /** 出牌明细 */
  plays: DuelRoundPlay[]

  /** 原因 */
  reasons: string[]

  /** 数量 */
  count: number

  /** 保留数 */
  held: number

  /** 是否全部保留 */
  kept: boolean

  /** 填充数 */
  filled: number

  /** 融资数 */
  funded: number

  /** 消耗数 */
  consumed: number

  /** 收益 */
  gain: number

  /** 出售所得 */
  sale: number

  /** 融资所得 */
  financing: number

  /** 保底 */
  floor: number
}

/** 回执明细中的单次出牌 */
export type DuelRoundPlay = {
  /** 回合 */
  round: number

  /** 招式 */
  move: number

  /** 权重 */
  weight: number

  /** 数量 */
  count: number
}

/** 领奖回执 */
export type DuelReceipt = {
  /** 回执 Id */
  id: string

  /** 对局 Id */
  match: string

  /** 出战圣殿 */
  hero: DuelHero

  /** 奖励明细 */
  rows: DuelReceiptRow[]

  /** 容量 */
  capacity: number

  /** 费用 */
  fee: number

  /** 锁定数 */
  locked: number

  /** 返还数 */
  refund: number

  /** 保留数 */
  held: number

  /** 填充数 */
  filled: number

  /** 融资数 */
  funded: number

  /** 消耗数 */
  consumed: number

  /** 出售所得 */
  sale: number

  /** 融资所得 */
  financing: number

  /** 净变化 */
  net: number

  /** 收益 */
  gain: number

  /** 碎片数 */
  shards: number
}

/** 对局玩家（接口原始结构） */
export type DuelPlayerRaw = {
  /** 出战圣殿 */
  hero?: {
    /** 圣殿 Id */
    Id?: number

    /** 圣殿名称 */
    Name?: string

    /** 图标 */
    Icon?: string

    /** 等级 */
    Level?: number

    /** 精炼度 */
    Refine?: number

    /** 所属玩家 */
    Player?: Partial<DuelHeroPlayer>
  }

  /** 当前血量 */
  hp?: number

  /** 血量上限 */
  max?: number

  /** 受到伤害 */
  damage?: number

  /** 护盾 */
  shield?: number

  /** 回复 */
  heal?: number

  /** 反击 */
  counter?: number

  /** 融资 */
  funds?: number

  /** 加成 */
  bonus?: number

  /** 吸收 */
  absorbed?: number

  /** 屏障 */
  barrier?: number
}

/** 对局玩家展示结构 */
export type DuelPlayer = {
  /** 出战圣殿 */
  hero?: {
    /** 圣殿 Id */
    Id?: number

    /** 圣殿名称 */
    Name?: string

    /** 图标 */
    Icon?: string

    /** 等级 */
    Level?: number
  }

  /** 当前血量 */
  hp: number

  /** 血量上限 */
  max: number
}

/** 对局状态 */
export type DuelGame = {
  /** 当前回合 */
  round: number

  /** 双方玩家 */
  players: DuelPlayer[]
}

/** 服务端对局状态 */
export type DuelState = {
  /** 版本号 */
  revision: number

  /** 对局阶段 */
  phase: 'idle' | 'playing' | 'retry' | 'pending'

  /** 刮刮乐份数 */
  units: number

  /** 已尝试次数 */
  attempts: number

  /** 掉落数 */
  drops: number

  /** 是否托管 */
  auto: boolean

  /** 到期时间 */
  due: number | null

  /** 门票 */
  ticket: string | null

  /** 上局回执 */
  receipt: DuelReceipt | null

  /** 当前对局 */
  game: DuelGame | null
}

/** 对战大厅 */
export type DuelLobby = {
  /** 当前玩家 */
  Player: DuelHeroPlayer

  /** 可选出战圣殿 */
  Heroes: DuelHero[]

  /** 服务端对局状态 */
  state: DuelState

  /** 是否可出售 */
  selling: boolean

  /** 是否已付费 */
  paid: boolean

  /** 今日剩余次数 */
  remaining: number

  /** 是否接受对战 */
  accepting: boolean

  /** 是否可挑战 */
  challenges: boolean

  /** 是否在线 */
  online: boolean
}

/** 选手展示数据 */
export type DuelFighter = {
  /** 圣殿 Id */
  id: number

  /** 圣殿名称 */
  name: string

  /** 图标 */
  icon: string

  /** 等级 */
  level: number

  /** 精炼度 */
  refine: number

  /** 所属玩家 Id */
  playerId: number

  /** 所属玩家昵称 */
  playerName: string

  /** 所属玩家头像 */
  avatar: string

  /** 当前血量 */
  hp: number

  /** 血量上限 */
  max: number
}

/** 回合中单张出牌 */
export type DuelCardAction = {
  /** 角色 Id */
  id: number

  /** 角色名 */
  name: string

  /** 图标 */
  icon: string

  /** 等级 */
  level: number

  /** 专精 */
  specialty: number

  /** 加成 */
  bonus: number

  /** 招式 */
  move: number

  /** 战力 */
  power: number

  /** 被替换的角色 */
  replaced: {
    /** 名称 */
    name: string

    /** 图标 */
    icon: string
  } | null
}

/** 一方回合出牌计划 */
export type DuelRoundPlan = {
  /** 费用 */
  cost: number

  /** 变更数 */
  changed: number

  /** 出牌列表 */
  actions: DuelCardAction[]
}

/** 一方回合结算数据 */
export type DuelRoundPlayer = {
  /** 当前血量 */
  hp: number

  /** 血量上限 */
  max: number

  /** 受到伤害 */
  damage: number

  /** 护盾 */
  shield: number

  /** 回复 */
  heal: number

  /** 反击 */
  counter: number

  /** 融资 */
  funds: number

  /** 加成 */
  bonus: number

  /** 吸收 */
  absorbed: number

  /** 屏障 */
  barrier: number
}

/** 单回合数据 */
export type DuelRoundData = {
  /** 回合数 */
  round: number

  /** 局数 */
  attempt: number

  /** 各路克制结果 */
  lanes: string[]

  /** 疲劳伤害 */
  fatigue: number

  /** 是否结束 */
  over: boolean

  /** 双方出牌计划 */
  plans: DuelRoundPlan[]

  /** 双方结算数据 */
  players: DuelRoundPlayer[]
}

/** 本地对局记录 */
export type DuelRecord = {
  /** 记录 Id */
  id: string

  /** 开始时间 */
  time: number

  /** 是否免费练习 */
  practice: boolean

  /** 对局结果 */
  result: DuelResult

  /** 结束阶段 */
  phase: string

  /** 我方选手 */
  hero: DuelFighter

  /** 对手选手 */
  enemy: DuelFighter

  /** 回合记录 */
  rounds: DuelRoundData[]

  /** 奖励列表 */
  bonus: Bonus

  /** 费用 */
  fee: number

  /** 保留股数 */
  held: number

  /** 净变化 */
  net: number
}

/** 招式克制提示 */
export type DuelLaneInfo = {
  /** 标题 */
  title: string

  /** 说明 */
  sub: string

  /** 色调 */
  tone: DuelLaneTone

  /** 克制方招式（0出售 / 1融资 / 2充能） */
  from?: number

  /** 被克方招式 */
  to?: number
}

/** 排行主将 */
export type DuelRankingHero = {
  /** 圣殿 Id */
  Id: number

  /** 圣殿名称 */
  Name: string

  /** 等级 */
  Level: number

  /** 阶位 */
  Tier: number

  /** 精炼度 */
  Refine: number

  /** 星之力 */
  StarForces?: number

  /** 图标 */
  Icon: string

  /** 剩余血量 */
  hp?: number

  /** 所属玩家 */
  Player: DuelHeroPlayer
}

/** 排行玩家 */
export type DuelRankingPlayer = {
  /** 玩家 Id */
  Id: number

  /** 昵称 */
  Nickname: string

  /** 头像 */
  Avatar: string
}

/** 排行行数据 */
export type DuelRankingRow = {
  /** 主将 */
  hero?: DuelRankingHero

  /** 玩家 */
  player?: DuelRankingPlayer

  /** 胜场 */
  wins: number

  /** 平局 */
  draws: number

  /** 负场 */
  losses: number

  /** 总场次 */
  games?: number

  /** 胜率 */
  rate: number

  /** 是否满足上榜条件 */
  qualified?: boolean

  /** 托管场次 */
  automatic?: number

  /** 被匹配场次 */
  defending?: number
}

/** 排行榜结果 */
export type DuelRankingResult = {
  /** 排行行 */
  rows: DuelRankingRow[]

  /** 是否有下一页 */
  more: boolean
}

/** 账号对局记录 */
export type DuelOnlineRecord = {
  /** 记录 Id */
  id: string

  /** 时间 */
  time: number

  /** 操作模式 */
  mode: string

  /** 结果数值（正数胜 / 0 平 / 负数负） */
  outcome: number

  /** 降档数 */
  drops?: number

  /** 是否主动挑战 */
  challenge?: boolean

  /** 匹配局数 */
  attempt?: number

  /** 是否计榜 */
  ranked?: boolean

  /** 双方主将 */
  sides: DuelRankingHero[]

  /** 回合数据 */
  rounds?: unknown[]

  /** 锁定数 */
  locked?: number

  /** 奖励 */
  reward?: {
    /** 保留股数 */
    held: number

    /** 净变化 */
    net: number

    /** 收益 */
    gain: number

    /** 碎片数 */
    shards: number
  }
}

/** 单张出牌接口原始结构 */
export type DuelActionRaw = {
  /** 角色 */
  card?: {
    /** 角色 Id */
    Id?: number

    /** 角色名 */
    Name?: string

    /** 图标 */
    Icon?: string

    /** 等级 */
    Level?: number

    /** 专精 */
    specialty?: number

    /** 加成 */
    bonus?: number

    /** 被替换的角色 */
    replaced?: {
      /** 名称 */
      Name?: string

      /** 图标 */
      Icon?: string
    }
  }

  /** 招式 */
  move?: number

  /** 战力 */
  power?: number
}

/** 回合接口原始结构 */
export type DuelTurnRaw = {
  /** 各路克制结果 */
  lanes?: string[]

  /** 疲劳伤害 */
  fatigue?: number

  /** 是否结束 */
  over?: boolean

  /** 双方出牌计划 */
  plans?: {
    /** 费用 */
    cost?: number

    /** 变更数 */
    changed?: number

    /** 出牌列表 */
    actions?: (DuelActionRaw | null)[]
  }[]

  /** 双方结算数据 */
  players?: DuelPlayerRaw[]
}

/** 刮刮乐日榜详情 */
export type DuelLotteryRankDetail = {
  /** 消耗价格 */
  price: number

  /** 总价值 */
  total: number

  /** 奖励列表 */
  list: [number, string, string, number, number, number][]

  /** 用户信息 */
  user: {
    /** 用户名 */
    username: string

    /** 昵称 */
    nickname: string

    /** 头像 */
    avatar: string
  }
}

/** 刮刮乐日榜用户信息 */
export type DuelLotteryRankUser = {
  /** 用户名 */
  username?: string

  /** 昵称 */
  nickname?: string

  /** 头像 */
  avatar?: { large?: string } | string
}
