/*
 * @Author: czy0729
 * @Date: 2026-12-24 03:14:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 14:35:00
 *
 * 小圣杯接口原始数据类型 (服务端 PascalCase)
 */

/** 角色对象 */
export type TinygrailCharacter = {
  /** 角色 Id */
  Id: number

  /** 角色 Id（部分接口返回） */
  CharacterId?: number

  /** 角色名 */
  Name: string

  /** 图标地址 */
  Icon: string

  /** 封面地址 */
  Cover?: string

  /** 当前价格 */
  Current: number

  /** 涨跌额 */
  Change: number

  /** 涨跌幅（百分比） */
  Fluctuation: number

  /** 总股数 */
  Total: number

  /** 市值 */
  MarketValue: number

  /** 英灵殿底价 */
  Price: number

  /** 基本股息 */
  Rate: number

  /** 等级 */
  Level: number

  /** 排名 */
  Rank: number

  /** 星数 */
  Stars: number

  /** 星之力 */
  StarForces: number

  /** 献祭数 */
  Sacrifices: number

  /** 股息 */
  Bonus: number

  /** 冠数 */
  Crown: number

  /** 卖单数 */
  Asks: number

  /** 买单数 */
  Bids: number

  /** 最近挂单时间 */
  LastOrder: string

  /** 最近成交时间（未使用） */
  LastDeal: string

  /** 持有人数 */
  Users: number

  /** 状态 */
  State: number

  /** 类型 */
  Type: number

  /** ICO 结束时间 */
  End: string

  /** 退市 / 清零计数 */
  ZeroCount: number

  /** 最后修改人 Id（未使用） */
  LastModifier: number

  /** 上市时间 */
  ListedDate: string

  /** 更新时间（未使用） */
  LastUpdate: string

  /** 关联条目 Id（未使用） */
  SubjectId: number

  /** 关联条目名称（未使用） */
  SubjectName: string | null

  /** 放送日期（未使用） */
  AirDate: string

  /** 下一星所需星之力（未使用） */
  NextStar: number

  /** 圣殿对战胜场（未使用） */
  RaidWin: number

  /** 圣殿对战负场（未使用） */
  RaidLose: number

  /** 战斗胜场（未使用） */
  BattleWin: number

  /** 战斗负场（未使用） */
  BattleLose: number

  /** 用户持有总数（未使用） */
  UserTotal: number

  /** 用户持有数 */
  UserAmount: number
}

/** 市场深度 */
export type TinygrailDepth = {
  /** 卖盘深度 */
  Asks: {
    /** 委托价格 */
    Price: number

    /** 委托数量 */
    Amount: number
  }[]

  /** 买盘深度 */
  Bids: {
    /** 委托价格 */
    Price: number

    /** 委托数量 */
    Amount: number
  }[]
}

/** K 线 / 成交点 */
export type TinygrailKlineItem = {
  /** 时间 */
  Time: string

  /** 开盘价 */
  Begin: number

  /** 收盘价 */
  End: number

  /** 最低价 */
  Low: number

  /** 最高价 */
  High: number

  /** 成交量 */
  Amount: number

  /** 成交价 */
  Price: number
}

/** 用户资产概览 */
export type TinygrailUserAssets = {
  /** 用户 Id */
  Id: string

  /** 用户名 */
  Name: string

  /** 昵称 */
  Nickname: string

  /** 头像 */
  Avatar: string

  /** 可用余额 */
  Balance: number

  /** 总资产 */
  Assets: number

  /** 排名 */
  LastIndex: number

  /** 类型 */
  Type: number

  /** 状态 */
  State: number

  /** 显示每日数据（未使用） */
  ShowDaily: boolean

  /** 显示每周数据（未使用） */
  ShowWeekly: boolean
}

/** 角色持仓 / 固定资产项 */
export type TinygrailCharacterAssetItem = TinygrailCharacter & {
  /** 塔可用资产 */
  Assets?: number
}

/** 全部持仓 */
export type TinygrailCharaAssetsRaw = {
  /** 用户 Id */
  Id: string

  /** 可用余额 */
  Balance: number

  /** 角色持仓 */
  Characters: TinygrailCharacterAssetItem[]

  /** ICO 持仓 */
  Initials: TinygrailCharacterAssetItem[]
}

/** 我的挂单 / 交易历史项 */
export type TinygrailOrderHistoryItem = {
  /** 记录 Id */
  Id: number

  /** 角色 Id */
  CharacterId: number

  /** 数量 */
  Amount: number

  /** 价格 */
  Price: number

  /** 类型 */
  Type: number

  /** 成交时间 */
  TradeTime: string
}

/** 我的挂单项 */
export type TinygrailOpenOrderItem = {
  /** 挂单 Id */
  Id: number

  /** 角色 Id */
  CharacterId: number

  /** 数量 */
  Amount: number

  /** 价格 */
  Price: number

  /** 挂单时间 */
  Begin: string

  /** 类型 */
  Type: number
}

/** 我的持仓 */
export type TinygrailMyCharaAssetsRaw = {
  /** 角色持仓 */
  Characters: TinygrailCharacter[]

  /** ICO 持仓 */
  Initials: TinygrailCharacter[]
}

/** 我的挂单 / 交易 */
export type TinygrailUserCharaLogs = {
  /** 角色 Id */
  Id: number

  /** 持有数量 */
  Amount: number

  /** 可用余额 */
  Balance: number

  /** 卖单历史 */
  AskHistory: TinygrailOrderHistoryItem[]

  /** 当前卖单 */
  Asks: TinygrailOpenOrderItem[]

  /** 买单历史 */
  BidHistory: TinygrailOrderHistoryItem[]

  /** 当前买单 */
  Bids: TinygrailOpenOrderItem[]

  /** 献祭数 */
  Sacrifices: number
}

/** 资金日志项 */
export type TinygrailBalanceLogItem = {
  /** 记录 Id */
  Id: number

  /** 变动后余额 */
  Balance: number

  /** 变动金额 */
  Change: number

  /** 变动股数 */
  Amount?: number

  /** 记录时间 */
  LogTime: string

  /** 关联角色 Id */
  RelatedId: number

  /** 描述 */
  Description: string
}

/** 红包记录项 */
export type TinygrailSendLogItem = {
  /** 记录 Id */
  Id: number

  /** 用户 Id */
  UserId: string

  /** 关联用户名 */
  RelatedName: string

  /** 变动金额 */
  Change: number

  /** 描述 */
  Description: string

  /** 记录时间 */
  LogTime: string

  /** 类型 */
  Type: number

  /** 状态 */
  State: number
}

/** 持有可拍卖信息 */
export type TinygrailValhallChara = {
  /** 可拍卖数量 */
  Amount: number

  /** 底价 */
  Price: number
}

/** 圣殿对象 */
export type TinygrailTempleItem = {
  /** 圣殿 Id */
  Id: number

  /** 圣殿主人 Id */
  UserId: number

  /** 角色 Id */
  CharacterId: number

  /** 用户名 */
  Name: string

  /** 昵称 */
  Nickname: string

  /** 头像 */
  Avatar: string

  /** 封面 */
  Cover: string

  /** 大封面（未使用） */
  LargeCover: string | null

  /** 线条配置 */
  Line: string | null

  /** 封面来源（未使用） */
  Source: string | null

  /** 槽位配置（未使用） */
  Slots: unknown | null

  /** 连接信息 */
  Link: unknown | null

  /** 连接 Id（未使用） */
  LinkId: number

  /** 连接资产（未使用） */
  LinkedAssets: number

  /** 资产 */
  Assets: number

  /** 献祭数 */
  Sacrifices: number

  /** 等级 */
  Level: number

  /** 精炼等级 */
  Refine: number

  /** 底价 */
  Price: number

  /** 股息率 */
  Rate: number

  /** 我的星之力 */
  StarForces: number

  /** 额外数值 */
  Extra: number

  /** 类型 */
  Type: number

  /** 状态 */
  State: number

  /** 创建时间（未使用） */
  Create: string

  /** 升级时间（未使用） */
  Upgrade: string

  /** 最近活跃时间 */
  LastActive: string

  /** 更新时间（未使用） */
  LastUpdate: string

  /** 最近连接时间（未使用） */
  LastLink: string

  /** 最后修改人 Id（未使用） */
  LastModifier: number

  /** 圣殿对战胜场（未使用） */
  RaidWin: number

  /** 圣殿对战负场（未使用） */
  RaidLose: number

  /** 战斗胜场（未使用） */
  BattleWin: number

  /** 战斗负场（未使用） */
  BattleLose: number

  /** 角色名 */
  CharacterName?: string

  /** 角色等级 */
  CharacterLevel?: number

  /** 角色排名 */
  CharacterRank?: number

  /** 角色星数 */
  CharacterStars?: number

  /** 角色星之力 */
  CharacterStarForces?: number
}

/** 董事会成员 */
export type TinygrailBoardMemberRaw = {
  /** 用户 Id */
  Id: string

  /** 昵称 */
  Nickname: string

  /** 头像 */
  Avatar: string

  /** 余额 */
  Balance: number

  /** 用户名 */
  Name: string

  /** 排名 */
  LastIndex: number

  /** 最近活跃时间 */
  LastActiveDate: string
}

/** 用户角色 / 可拍角色项 */
export type TinygrailUserCharaItem = TinygrailCharacter & {
  /** 当前用户持股总数（未使用） */
  UserTotal?: number

  /** 当前用户可用活股（未使用） */
  UserAmount?: number

  /** 用户转换的星之力（未使用） */
  UserStarForces?: number

  /** 幻想乡接口返回的当前用户持有数 */
  userAmount?: number
}

/** 番市首富项 */
export type TinygrailRichItemRaw = {
  /** 头像 */
  Avatar: string

  /** 昵称 */
  Nickname: string

  /** 用户名 */
  Name: string

  /** 总资产 */
  Assets: number

  /** 总余额 */
  TotalBalance: number

  /** 股份占比 */
  Share: number

  /** 本金 */
  Principal: number

  /** 最近活跃时间 */
  LastActiveDate: string

  /** 排名 */
  LastIndex: number

  /** 状态 */
  State: number
}

/** 财富榜玩家项 */
export type TinygrailWealthItemRaw = {
  /** 头像 */
  Avatar: string

  /** 昵称 */
  Nickname: string

  /** 用户名 */
  Name: string

  /** 昨日资产排名 */
  LastIndex: number

  /** 总资产 */
  Assets: number

  /** 税前周股息 */
  Share: number

  /** 持股股息 */
  StockDividend: number

  /** 圣殿股息 */
  TempleDividend: number

  /** 新股返税 */
  TaxReturn: number

  /** 预计所得税 */
  Tax: number

  /** 资产排名 */
  AssetRank: number

  /** 股息排名 */
  DividendRank: number

  /** 可用余额 */
  Balance: number

  /** 冻结资金 */
  Frozen: number

  /** 股票持仓 */
  Stocks: number

  /** 圣殿资产 */
  Temples: number
}

/** 财富榜冻结资金明细 */
export type TinygrailWealthFundsRaw = {
  /** 买入委托 */
  Bids: number

  /** 进行中的 ICO */
  Ico: number

  /** 本周竞拍 */
  Auctions: number
}

/** 财富榜响应 */
export type TinygrailWealthRaw = {
  /** 更新时间 */
  Updated: string

  /** 全榜最高税前周股息 */
  MaxDividend: number

  /** 当前用户 */
  Mine: TinygrailWealthItemRaw | null

  /** 当前用户冻结来源 */
  Funds: TinygrailWealthFundsRaw | null

  /** 榜单行 */
  Items: TinygrailWealthItemRaw[]
}

/** 财富榜持仓明细项 */
export type TinygrailWealthLotItemRaw = {
  /** 角色 Id */
  Id: number

  /** 角色名 */
  Name: string

  /** 数量 */
  Quantity: number

  /** 参考价 */
  Price: number

  /** 估值 */
  Value: number
}

/** 财富榜持仓明细分页 */
export type TinygrailWealthLotsRaw = {
  /** 更新时间 */
  Updated: string

  /** 所属用户 */
  Owner: string

  /** 总数 */
  Total: number

  /** 每页数量 */
  PageSize: number

  /** 明细行 */
  Items: TinygrailWealthLotItemRaw[]
}

/** 每周萌王项 */
export type TinygrailTopWeekItemRaw = {
  /** 角色 Id */
  CharacterId: number

  /** 角色名 */
  CharacterName?: string

  /** 角色名（历史排行） */
  Name?: string

  /** 角色等级 */
  CharacterLevel: number

  /** 头像 */
  Avatar: string

  /** 塔图封面（历史接口可能为空） */
  Cover?: string

  /** 额外数值 */
  Extra: number

  /** 价格 */
  Price: number

  /** 献祭数 */
  Sacrifices: number

  /** 类型 */
  Type: number

  /** 资产 */
  Assets: number
}

/** 通天塔项 */
export type TinygrailBabelItem = {
  /** 角色 Id */
  Id: number

  /** 角色名 */
  Name: string

  /** 图标 */
  Icon: string

  /** 当前价格 */
  Current: number

  /** 股息 */
  Bonus: number

  /** 股息率 */
  Rate: number

  /** 等级 */
  Level: number

  /** 排名 */
  Rank: number

  /** 星之力 */
  StarForces: number

  /** 星数 */
  Stars: number
}

/** 通天塔记录项 */
export type TinygrailStarLogItemRaw = {
  /** 记录 Id */
  Id: number

  /** 图标 */
  Icon: string

  /** 角色 Id */
  CharacterId: number

  /** 角色名 */
  CharacterName: string

  /** 用户 Id */
  UserId: string

  /** 用户名 */
  UserName: string

  /** 昵称 */
  Nickname: string

  /** 数量 */
  Amount: number

  /** 来源角色 Id */
  FromCharacterId: number

  /** 星数 */
  Stars: number

  /** 星之力 */
  StarForces: number

  /** 当前排名 */
  Rank: number

  /** 原排名 */
  OldRank: number

  /** 损耗（未使用） */
  Loss: number

  /** 记录时间 */
  LogTime: string

  /** 类型 */
  Type: number
}

/** 刮刮乐角色项 */
export type TinygrailScratchItem = {
  /** 角色 Id */
  Id: number

  /** 角色名 */
  Name: string

  /** 封面 */
  Cover: string

  /** 等级 */
  Level: number

  /** 退市 / 清零计数 */
  ZeroCount: number

  /** 当前价格 */
  CurrentPrice: number

  /** 数量 */
  Amount: number

  /** 出售价格 */
  SellPrice: number

  /** 出售数量 */
  SellAmount: number

  /** 融资价格 */
  FinancePrice: number
}

/** 道具项 */
export type TinygrailItemRaw = {
  /** 道具 Id */
  Id: number

  /** 名称 */
  Name: string

  /** 图标 */
  Icon: string

  /** 线条配置 */
  Line: string

  /** 数量 */
  Amount: number

  /** 最近获得时间 */
  Last: string
}

/** 搜索项 */
export type TinygrailSearchItem = {
  /** 角色 Id */
  Id: number

  /** 角色名 */
  Name: string

  /** ICO 状态 */
  ICO: string

  /** 等级 */
  Level: number
}

/** 角色搜索项 */
export type TinygrailCharacterSearchItem = {
  /** 角色 Id */
  Id?: number

  /** 角色 Id（部分接口返回） */
  CharacterId?: number

  /** 角色名 */
  Name: string

  /** 图标 */
  Icon?: string

  /** 等级 */
  Level: number

  /** ST 等级 */
  ZeroCount?: number

  /** 星级 */
  Stars?: number

  /** 星之力 */
  StarForces?: number

  /** 当前用户持股总数 */
  UserTotal?: number

  /** 当前用户可用活股 */
  UserAmount?: number

  /** 当前用户固定资产上限 */
  Sacrifices?: number

  /** ICO 状态 */
  ICO?: boolean
}

/** 我的买单 / 卖单项 */
export type TinygrailOrderListItem = TinygrailCharacter & {
  /** 当前用户持股总数（未使用） */
  UserTotal?: number

  /** 当前用户可用活股（未使用） */
  UserAmount?: number
}

/** 我的拍卖项 */
export type TinygrailAuctionItem = {
  /** 拍卖 Id */
  Id: number

  /** 角色 Id */
  CharacterId: number

  /** 图标 */
  Icon: string

  /** 角色名 */
  Name: string

  /** 等级 */
  Level: number

  /** 市值 */
  MarketValue: number

  /** 总股数 */
  Total: number

  /** 股息率 */
  Rate: number

  /** 状态 */
  State: number

  /** 类型 */
  Type: number

  /** 价格 */
  Price: number

  /** 数量 */
  Amount: number

  /** 竞拍价 */
  Bid: number

  /** 开始时间（未使用） */
  Start: string
}

/** 本周竞拍状态 */
export type TinygrailAuctionStatusItem = {
  /** 角色 Id */
  CharacterId: number

  /** 竞拍人数 */
  State: number

  /** 竞拍股数 */
  Type: number
}

/** 上周拍卖记录 */
export type TinygrailAuctionHistoryItem = {
  /** 角色 Id */
  CharacterId: number

  /** 用户名 */
  Username: string

  /** 昵称 */
  Nickname: string

  /** 竞拍价 */
  Bid: number

  /** 价格 */
  Price: number

  /** 数量 */
  Amount: number

  /** 状态 */
  State: number
}

/** 角色用户连接项 */
export type TinygrailUserLinkItem = {
  /** 连接 Id（未使用） */
  LinkId: number

  /** 角色 Id */
  CharacterId: number

  /** 角色名 */
  CharacterName: string

  /** 用户名 */
  Name: string

  /** 昵称 */
  Nickname: string

  /** 资产 */
  Assets: number

  /** 头像 */
  Avatar?: string

  /** 封面 */
  Cover?: string

  /** 等级 */
  Level?: number

  /** 献祭数 */
  Sacrifices?: number
}

/** 用户 ICO 项 */
export type TinygrailUserIcoItem = {
  /** 角色 Id */
  CharacterId: number

  /** 角色名 */
  Name: string

  /** 图标 */
  Icon: string

  /** 结束时间 */
  End: string

  /** 总量 */
  Total: number

  /** 状态 */
  State: number
}

/** ICO 参与者项 */
export type TinygrailInitialUserItem = {
  /** ICO Id */
  InitialId: number

  /** 头像 */
  Avatar: string

  /** 用户 Id */
  UserId: string

  /** 状态 */
  State: number

  /** 昵称 */
  NickName: string

  /** 用户名 */
  Name: string

  /** 注资金额 */
  Amount: number

  /** 排名 */
  LastIndex: number

  /** 开始时间 */
  Begin: string

  /** 结束时间 */
  End: string
}

/** ICO 详情 */
export type TinygrailIcoDetail = {
  /** 已注资金额 */
  Amount: number

  /** 其他扩展字段 */
  [key: string]: unknown
}

/** 删除投票项 */
export type TinygrailKillVote = Record<string, unknown>

/** 角色成交记录项 */
export type TinygrailTradeHistoryItem = {
  /** 角色 Id */
  CharacterId: number

  /** 角色名 */
  Name: string

  /** 成交时间 */
  TradeTime: string

  /** 卖家 Id（未使用） */
  Seller: string

  /** 卖家用户名（未使用） */
  SellerName: string

  /** 卖家 IP（未使用） */
  SellerIp: string

  /** 买家 Id（未使用） */
  Buyer: string

  /** 买家用户名（未使用） */
  BuyerName: string

  /** 买家 IP（未使用） */
  BuyerIp: string

  /** 成交价格 */
  Price: number

  /** 成交数量 */
  Amount: number
}

/** 资产榜用户 */
export type TinygrailWealthPlayerRaw = {
  /** 用户名 */
  Name: string

  /** 昵称 */
  Nickname: string

  /** 头像 */
  Avatar: string

  /** 资产 */
  Assets: number

  /** 股份占比 */
  Share: number

  /** 税费 */
  Tax: number

  /** 余额 */
  Balance: number

  /** 冻结金额（未使用） */
  Frozen: number

  /** 持股数（未使用） */
  Stocks: number

  /** 圣殿数 */
  Temples: number

  /** 股票股息（未使用） */
  StockDividend: number

  /** 圣殿股息（未使用） */
  TempleDividend: number

  /** 退税金额（未使用） */
  TaxReturn: number

  /** 资产排名（未使用） */
  AssetRank: number

  /** 股息排名（未使用） */
  DividendRank: number

  /** 排名 */
  LastIndex: number | null
}

/** 资产榜 */
export type TinygrailWealthResult = {
  /** 更新时间（未使用） */
  Updated: string

  /** 最高股息（未使用） */
  MaxDividend: number

  /** 我的资产榜条目（未使用） */
  Mine: TinygrailWealthPlayerRaw | null

  /** 资金分布（未使用） */
  Funds: {
    /** 买单资金 */
    Bids: number

    /** ICO 资金（未使用） */
    Ico: number

    /** 拍卖资金（未使用） */
    Auctions: number
  }

  /** 榜单条目 */
  Items: TinygrailWealthPlayerRaw[]
}

/** 资产榜明细 */
export type TinygrailWealthMineResult = {
  /** 更新时间（未使用） */
  Updated: string

  /** 用户名（未使用） */
  Owner: string

  /** 总条数 */
  Total: number

  /** 每页条数（未使用） */
  PageSize: number

  /** 明细条目 */
  Items: {
    /** 角色 Id */
    Id: number

    /** 角色名 */
    Name: string

    /** 数量（未使用） */
    Quantity: number

    /** 价格 */
    Price: number

    /** 市值 */
    Value: number
  }[]
}

/** OSS 上传签名 */
export type TinygrailOssSignature = {
  /** OSS AccessKey */
  Key: string

  /** OSS 签名 */
  Sign: string

  /** 签名日期 */
  Date: string
}
