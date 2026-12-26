/*
 * @Author: czy0729
 * @Date: 2026-12-24 03:14:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 14:35:00
 *
 * 小圣杯客户端领域模型 (camelCase, store 输出与 UI 消费)
 */
import type { Loaded, ListEmpty } from '../app'
import type { Id, MonoId, UserId } from '../bangumi'

/** 角色 / 圣殿 / 持仓等列表通用项 */
export type TinygrailItem = {
  /** 角色 Id */
  id: number

  /** 角色 Id（优先取 CharacterId） */
  monoId?: number

  /** 角色名 */
  name?: string

  /** 图标 */
  icon?: string

  /** 封面 */
  cover?: string

  /** 用户 Id */
  userId?: UserId

  /** 用户名 */
  userName?: string

  /** 用户名（未使用） */
  username?: string

  /** 昵称 */
  nickname?: string

  /** 头像 */
  avatar?: string

  /** 持有数量 */
  amount?: number

  /** 卖单数 */
  asks?: number

  /** 买单数 */
  bids?: number

  /** 塔可用资产 */
  assets?: number

  /** 股息 */
  bonus?: number

  /** 涨跌额 */
  change?: number

  /** 角色等级 */
  cLevel?: number

  /** 冠数 */
  crown?: number

  /** 当前价格 */
  current?: number

  /** 结束时间 */
  end?: string

  /** 涨跌幅 */
  fluctuation?: number

  /** ICO Id */
  icoId?: number

  /** 最近成交时间（未使用） */
  lastDeal?: string

  /** 最近挂单时间 */
  lastOrder?: string

  /** 等级 */
  level?: number

  /** 上市时间 */
  listedDate?: string

  /** 市值 */
  marketValue?: number

  /** 价格 / 底价 */
  price?: number

  /** 排名 */
  rank?: number

  /** 股息率 */
  rate?: number

  /** 精炼等级 */
  refine?: number

  /** 献祭数（行情列表字段） */
  sa?: number

  /** 献祭数 */
  sacrifices?: number

  /** 退市 / 清零计数 */
  st?: number

  /** 星之力 */
  starForces?: number

  /** 星数 */
  stars?: number

  /** 状态 */
  state?: number

  /** 关联条目 Id */
  subjectId?: number

  /** 关联条目名称 */
  subjectName?: string

  /** 总股数 / 总量 */
  total?: number

  /** 类型 */
  type?: number

  /** 持有人数 */
  users?: number

  /** 用户持有数 */
  userAmount?: number

  /** 当前用户持股总数 */
  userTotal?: number

  /** 我转换的星之力 */
  userStarForces?: number

  /** 最近活跃时间 */
  lastActive?: string

  /** 竞拍价 */
  bid?: number

  /** 开始时间 */
  start?: string

  /** 时间 */
  time?: string

  /** 竞拍状态 */
  auction?: {
    /** 拍卖总量 */
    total: number

    /** 竞拍人数 */
    state: number

    /** 拍卖类型 */
    type: number
  } | null

  /** 第一卖单价 */
  firstAsks?: number

  /** 第一挂单数量 */
  firstAmount?: number

  /** 第一买单价 */
  firstBids?: number

  /** 评分标记 */
  mark?: string | number

  /** 列表序号 */
  _index?: number

  /** 加载时间 */
  _loaded?: Loaded
}

/** 我的道具项 */
export type TinygrailUserItem = {
  /** 道具 Id */
  id: number

  /** 名称 */
  name: string

  /** 图标 */
  icon: string

  /** 线条配置 */
  line: string

  /** 数量 */
  amount: number

  /** 最近获得时间 */
  last: string
}

/** 番市首富项 */
export type TinygrailRichItem = {
  /** 头像 */
  avatar: string

  /** 昵称 */
  nickname: string

  /** 用户 Id */
  userId: UserId

  /** 总资产 */
  assets: string

  /** 总余额 */
  total: string

  /** 股份占比 */
  share: string

  /** 本金 */
  principal: number

  /** 最近活跃时间 */
  lastActiveDate: string

  /** 排名 */
  lastIndex: number

  /** 状态 */
  state: number
}

/** 财富榜玩家项 */
export type TinygrailWealthItem = {
  /** 头像 */
  avatar: string

  /** 昵称 */
  nickname: string

  /** 用户名 */
  userId: UserId

  /** 总资产 */
  assets: number

  /** 可用余额 */
  balance: number

  /** 冻结资金 */
  frozen: number

  /** 股票持仓 */
  stocks: number

  /** 圣殿资产 */
  temples: number

  /** 税前周股息 */
  share: number

  /** 预计所得税 */
  tax: number

  /** 持股股息 */
  stockDividend: number

  /** 圣殿股息 */
  templeDividend: number

  /** 新股返税 */
  taxReturn: number

  /** 资产排名 */
  assetRank: number

  /** 股息排名 */
  dividendRank: number

  /** 昨日资产排名 */
  lastIndex: number
}

/** 财富榜冻结资金明细 */
export type TinygrailWealthFunds = {
  /** 买入委托 */
  bids: number

  /** 进行中的 ICO */
  ico: number

  /** 本周竞拍 */
  auctions: number
}

/** 财富榜响应 */
export type TinygrailWealth = {
  /** 更新时间 */
  updated: string

  /** 全榜最高税前周股息 */
  maxDividend: number

  /** 当前用户 */
  mine: TinygrailWealthItem | null

  /** 当前用户冻结来源 */
  funds: TinygrailWealthFunds | null

  /** 榜单行 */
  list: TinygrailWealthItem[]

  /** 加载时间 */
  _loaded: Loaded
}

/** 财富榜持仓明细项 */
export type TinygrailWealthLotItem = {
  /** 角色 Id */
  id: number

  /** 角色名 */
  name: string

  /** 数量 */
  quantity: number

  /** 参考价 */
  price: number

  /** 估值 */
  value: number
}

/** 财富榜持仓明细分页 */
export type TinygrailWealthLots = {
  /** 更新时间 */
  updated: string

  /** 所属用户 */
  owner: UserId

  /** 总数 */
  total: number

  /** 每页数量 */
  pageSize: number

  /** 明细行 */
  items: TinygrailWealthLotItem[]
}

/** 每周萌王历史项 */
export type TinygrailTopWeekHistoryItem = {
  /** 资产 */
  assets: number

  /** 头像 */
  avatar: string

  /** 塔图封面 */
  cover?: string

  /** 额外数值 */
  extra: number

  /** 角色 Id */
  id: number

  /** 等级 */
  level: number

  /** 角色名 */
  name: string

  /** 价格 */
  price: number

  /** 排名 */
  rank: number

  /** 献祭数 */
  sacrifices: number

  /** 类型 */
  type: number
}

/** 每周萌王项 */
export type TinygrailTopWeekItem = {
  /** 资产 */
  assets: number

  /** 头像 */
  avatar: string

  /** 塔图封面 */
  cover?: string

  /** 额外数值 */
  extra: number

  /** 额外数值变化 */
  extraChange?: number

  /** 角色 Id */
  id: number

  /** 等级 */
  level: number

  /** 角色名 */
  name: string

  /** 价格 */
  price: number

  /** 排名 */
  rank: number

  /** 排名变化（含新上榜） */
  rankChange?: number | 'new'

  /** 献祭数 */
  sacrifices: number

  /** 类型 */
  type: number

  /** 类型变化 */
  typeChange?: number
}

/** 通天塔记录项 */
export type TinygrailStarLogItem = {
  /** 数量 */
  amount: number

  /** 来源角色 Id */
  fromMonoId: number

  /** 图标 */
  icon: string

  /** 记录 Id */
  id: number

  /** 角色 Id */
  monoId: number

  /** 角色名 */
  name: string

  /** 原排名 */
  oldRank: number

  /** 当前排名 */
  rank: number

  /** 星数 */
  stars: number

  /** 记录时间 */
  time: string

  /** 类型 */
  type: number

  /** 用户 Id */
  userId: string

  /** 用户名 */
  userName: string
}

/** 红包记录项 */
export type TinygrailRedPacketLogItem = {
  /** 记录 Id */
  id: number

  /** 用户 Id */
  userId: UserId

  /** 关联用户名 */
  relatedName: string

  /** 变动金额 */
  change: number

  /** 描述 */
  description: string

  /** 记录时间 */
  logTime: string

  /** 类型 */
  type: number

  /** 状态 */
  state: number
}

/** 精炼排行圣殿项 */
export type TinygrailRefineTempleItem = {
  /** 角色 Id */
  monoId: number

  /** 封面 */
  cover: string

  /** 角色名 */
  name: string

  /** 等级 */
  level: number

  /** 用户 Id */
  userId: UserId

  /** 用户名 */
  userName: string

  /** 精炼等级 */
  refine: number

  /** 资产 */
  assets: number

  /** 献祭数 */
  sacrifices: number

  /** 最近活跃时间 */
  lastActive: string
}

/** 董事会成员，来自 fetchUsers */
export type TinygrailBoardMember = {
  /** 用户 Id */
  id?: UserId

  /** 用户名 */
  name: string

  /** 昵称 */
  nickName: string

  /** 头像 */
  avatar: string

  /** 余额 */
  balance: number

  /** 排名 */
  lastIndex: number

  /** 最近活跃时间 */
  lastActiveDate: string
}

/** 董事会成员列表 */
export type TinygrailBoardMembers = ListEmpty<TinygrailBoardMember> & {
  /** 成员总数 */
  total?: number
}

/** 我的圣殿 / 角色圣殿项 */
export type TinygrailMyTemple = {
  /** 头像 */
  avatar?: string

  /** 角色 Id */
  id: number

  /** 封面 */
  cover?: string

  /** 角色名 */
  name?: string

  /** 昵称 */
  nickname?: string

  /** 等级 */
  level?: number

  /** 资产 */
  assets?: number

  /** 献祭数 */
  sacrifices?: number

  /** 我的星之力 */
  userStarForces?: number

  /** 精炼等级 */
  refine?: number

  /** 最近活跃时间 */
  lastActive?: string

  /** 加载时间 */
  _loaded?: Loaded
}

/** 资产概览 */
export type TinygrailAssets = {
  /** 用户 Id */
  id: UserId

  /** 可用余额 */
  balance: number

  /** 总资产 */
  assets: number

  /** 排名 */
  lastIndex: number

  /** 加载时间 */
  _loaded: Loaded
}

/** 用户资产概览中的角色 / ICO 项 */
export type TinygrailCharaAssetItem = {
  /** 股息 */
  bonus: number

  /** 涨跌额 */
  change: number

  /** 当前价格 */
  current: number

  /** 涨跌幅 */
  fluctuation: number

  /** 图标 */
  icon: string

  /** 角色 Id */
  id: number

  /** 等级 */
  level: number

  /** 市值 */
  marketValue: number

  /** 角色名 */
  name: string

  /** 股息率 */
  rate: number

  /** 状态 */
  state: number

  /** 总股数 */
  total: number

  /** 结束时间 */
  end?: string

  /** 角色 Id */
  monoId?: number
}

/** 用户全部持仓 */
export type TinygrailCharaAssets = {
  /** 用户 Id */
  id: UserId

  /** 可用余额 */
  balance: number

  /** 角色持仓 */
  characters: TinygrailCharaAssetItem[]

  /** ICO 持仓 */
  initials: TinygrailCharaAssetItem[]

  /** 加载时间 */
  _loaded?: Loaded
}

/** 挂单 / 交易记录项 */
export type TinygrailOrderRecord = {
  /** 记录 Id */
  id: number

  /** 角色 Id */
  characterId?: number

  /** 角色 Id */
  monoId?: number

  /** 数量 */
  amount: number

  /** 价格 */
  price: number

  /** 类型 */
  type?: number

  /** 成交时间 */
  time?: string

  /** 挂单时间 */
  begin?: string
}

/** 用户角色挂单 / 交易记录 */
export type TinygrailUserLogs = {
  /** 角色 Id */
  id: number

  /** 持有数量 */
  amount: number

  /** 可用余额 */
  balance: number

  /** 卖单历史 */
  askHistory: TinygrailOrderRecord[]

  /** 当前卖单 */
  asks: TinygrailOrderRecord[]

  /** 买单历史 */
  bidHistory: TinygrailOrderRecord[]

  /** 当前买单 */
  bids: TinygrailOrderRecord[]

  /** 献祭数 */
  sacrifices: number

  /** 加载时间 */
  _loaded?: Loaded
}

/** K 线数据点 */
export type TinygrailKlinePoint = {
  /** 时间 */
  time: string

  /** 开盘价 */
  begin: number

  /** 收盘价 */
  end: number

  /** 最低价 */
  low: number

  /** 最高价 */
  high: number

  /** 成交量 */
  amount: number

  /** 成交价 */
  price: number
}

/** K 线数据 */
export type TinygrailKline = {
  /** 角色 Id */
  id: Id

  /** K 线数据点 */
  data: TinygrailKlinePoint[]

  /** 加载时间 */
  _loaded?: Loaded
}

/** 市场深度点 */
export type TinygrailDepthPoint = {
  /** 价格 */
  price: number

  /** 数量 */
  amount: number
}

/** 市场深度数据 */
export type TinygrailDepthModel = {
  /** 角色 Id */
  id: Id

  /** 卖盘 */
  asks: TinygrailDepthPoint[]

  /** 买盘 */
  bids: TinygrailDepthPoint[]

  /** 加载时间 */
  _loaded?: Loaded
}

/** 竞拍状态 */
export type TinygrailAuctionStatusModel = {
  /** 竞拍人数 */
  state: number

  /** 竞拍股数 */
  type: number

  /** 加载时间 */
  _loaded?: Loaded
}

/** 英灵殿可拍卖信息 */
export type TinygrailValhallCharaModel = {
  /** 可拍卖数量 */
  amount?: number

  /** 底价 */
  price?: number

  /** 加载时间 */
  _loaded?: Loaded
}

/** 拍卖项 */
export type TinygrailAuctionListItem = {
  /** 拍卖 Id */
  id: number

  /** 角色名 */
  name: string

  /** 昵称 */
  nickname: string

  /** 开始时间 */
  time: string

  /** 价格 */
  price: number

  /** 数量 */
  amount: number

  /** 状态 */
  state: number
}

/** ICO 参与者项 */
export type TinygrailInitialItem = {
  /** ICO Id */
  id: number

  /** 头像 */
  avatar: string

  /** 用户 Id */
  userId: UserId

  /** 状态 */
  state: number

  /** 昵称 */
  nickName: string

  /** 用户名 */
  name: string

  /** 注资金额 */
  amount: number

  /** 排名 */
  lastIndex: string

  /** 开始时间 */
  begin: string

  /** 结束时间 */
  end: string
}

/** 资金日志项 */
export type TinygrailBalanceModel = {
  /** 记录 Id */
  id: number

  /** 变动后余额 */
  balance: number

  /** 变动金额 */
  change: number

  /** 变动股数 */
  amount: number

  /** 记录时间 */
  time: string

  /** 关联角色 Id */
  charaId: number

  /** 描述 */
  desc: string
}

/** 分红试算 */
export type TinygrailTestModel = {
  /** 每日分红 */
  Daily: number

  /** 股份占比 */
  Share: number

  /** 税费 */
  Tax: number

  /** 圣殿数 */
  Temples: number

  /** 合计 */
  Total: number

  /** 加载时间 */
  _loaded?: Loaded
}

/** 我的持仓 */
export type TinygrailMyCharaAssets = {
  /** 角色持仓 */
  chara: ListEmpty<TinygrailItem>

  /** ICO 持仓 */
  ico: ListEmpty<TinygrailItem>

  /** 加载时间 */
  _loaded?: Loaded
}

/** 收藏角色数量映射 */
export type TinygrailCollected = Record<Id, number>

/** 角色图片 */
export type TinygrailPic = {
  /** 角色 Id */
  monoId: MonoId

  /** 角色名 */
  name: string
}
