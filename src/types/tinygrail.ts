/*
 * @Author: czy0729
 * @Date: 2026-12-23 15:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 15:30:00
 *
 * 小圣杯接口原始数据类型 (服务端 PascalCase)
 */

/** 小圣杯接口统一响应信封 */
export type TinygrailResponse<T = unknown> = {
  /** 0 成功, 非 0 失败 */
  State: number
  Value: T
  Message?: string
}

/** 标准分页容器 */
export type TinygrailPaged<T> = {
  Items: T[]
  CurrentPage: number
  TotalPages: number
  TotalItems: number
  ItemsPerPage: number
}

/** 用户交易记录分页 */
export type TinygrailHistoryPaged<T> = TinygrailPaged<T> & {
  SnapshotId: string | number
  HasNextPage: boolean
  CountPending: boolean
  CountReady: boolean
  CountCached: boolean
}

/** 角色对象 */
export type TinygrailCharacter = {
  Id: number
  CharacterId?: number
  Name: string
  Icon: string
  Cover?: string
  Current: number
  Change: number
  Fluctuation: number
  Total: number
  MarketValue: number
  Price: number
  Rate: number
  Level: number
  Rank: number
  Stars: number
  StarForces: number
  Sacrifices: number
  Bonus: number
  Crown: number
  Asks: number
  Bids: number
  LastOrder: string
  LastDeal: string
  Users: number
  State: number
  Type: number
  End: string
  ZeroCount: number
  LastModifier: number
  ListedDate: string
  LastUpdate: string
  SubjectId: number
  SubjectName: string | null
  AirDate: string
  NextStar: number
  RaidWin: number
  RaidLose: number
  BattleWin: number
  BattleLose: number
  UserTotal: number
  UserAmount: number
}

/** 市场深度 */
export type TinygrailDepth = {
  Asks: { Price: number; Amount: number }[]
  Bids: { Price: number; Amount: number }[]
}

/** K 线 / 成交点 */
export type TinygrailKlineItem = {
  Time: string
  Begin: number
  End: number
  Low: number
  High: number
  Amount: number
  Price: number
}

/** 用户资产概览 */
export type TinygrailUserAssets = {
  Id: string
  Name: string
  Nickname: string
  Avatar: string
  Balance: number
  Assets: number
  LastIndex: number
  Type: number
  State: number
  ShowDaily: boolean
  ShowWeekly: boolean
}

/** 角色持仓 / 固定资产项 */
export type TinygrailCharacterAssetItem = TinygrailCharacter & {
  Assets?: number
}

/** 全部持仓 */
export type TinygrailCharaAssets = {
  Id: string
  Balance: number
  Characters: TinygrailCharacterAssetItem[]
  Initials: TinygrailCharacterAssetItem[]
}

/** 我的挂单 / 交易历史项 */
export type TinygrailOrderHistoryItem = {
  Id: number
  CharacterId: number
  Amount: number
  Price: number
  Type: number
  TradeTime: string
}

/** 我的挂单项 */
export type TinygrailOpenOrderItem = {
  Id: number
  CharacterId: number
  Amount: number
  Price: number
  Begin: string
  Type: number
}

/** 我的挂单 / 交易 */
export type TinygrailUserCharaLogs = {
  Id: number
  Amount: number
  Balance: number
  AskHistory: TinygrailOrderHistoryItem[]
  Asks: TinygrailOpenOrderItem[]
  BidHistory: TinygrailOrderHistoryItem[]
  Bids: TinygrailOpenOrderItem[]
  Sacrifices: number
}

/** 资金日志项 */
export type TinygrailBalanceLogItem = {
  Id: number
  Balance: number
  Change: number
  Amount?: number
  LogTime: string
  RelatedId: number
  Description: string
}

/** 红包记录项 */
export type TinygrailSendLogItem = {
  Id: number
  UserId: string
  RelatedName: string
  Change: number
  Description: string
  LogTime: string
  Type: number
  State: number
}

/** 持有可拍卖信息 */
export type TinygrailValhallChara = {
  Amount: number
  Price: number
}

/** 圣殿对象 */
export type TinygrailTempleItem = {
  Id: number
  UserId: number
  CharacterId: number
  Name: string
  Nickname: string
  Avatar: string
  Cover: string
  LargeCover: string | null
  Line: string | null
  Source: string | null
  Slots: unknown | null
  Link: unknown | null
  LinkId: number
  LinkedAssets: number
  Assets: number
  Sacrifices: number
  Level: number
  Refine: number
  Price: number
  Rate: number
  StarForces: number
  Extra: number
  Type: number
  State: number
  Create: string
  Upgrade: string
  LastActive: string
  LastUpdate: string
  LastLink: string
  LastModifier: number
  RaidWin: number
  RaidLose: number
  BattleWin: number
  BattleLose: number
  CharacterName?: string
  CharacterLevel?: number
  CharacterRank?: number
  CharacterStars?: number
  CharacterStarForces?: number
}

/** 董事会成员 */
export type TinygrailBoardMember = {
  Id: string
  Nickname: string
  Avatar: string
  Balance: number
  Name: string
  LastIndex: number
  LastActiveDate: string
}

/** 用户角色 / 可拍角色项 */
export type TinygrailUserCharaItem = TinygrailCharacter & {
  UserTotal?: number
  UserAmount?: number
  UserStarForces?: number
  userAmount?: number
}

/** 番市首富项 */
export type TinygrailRichItemRaw = {
  Avatar: string
  Nickname: string
  Name: string
  Assets: number
  TotalBalance: number
  Share: number
  Principal: number
  LastActiveDate: string
  LastIndex: number
  State: number
}

/** 每周萌王项 */
export type TinygrailTopWeekItemRaw = {
  CharacterId: number
  CharacterName?: string
  Name?: string
  CharacterLevel: number
  Avatar: string
  Extra: number
  Price: number
  Sacrifices: number
  Type: number
  Assets: number
}

/** 通天塔项 */
export type TinygrailBabelItem = {
  Id: number
  Name: string
  Icon: string
  Current: number
  Bonus: number
  Rate: number
  Level: number
  Rank: number
  StarForces: number
  Stars: number
}

/** 通天塔记录项 */
export type TinygrailStarLogItemRaw = {
  Id: number
  Icon: string
  CharacterId: number
  CharacterName: string
  UserId: string
  UserName: string
  Nickname: string
  Amount: number
  FromCharacterId: number
  Stars: number
  StarForces: number
  Rank: number
  OldRank: number
  Loss: number
  LogTime: string
  Type: number
}

/** 刮刮乐角色项 */
export type TinygrailScratchItem = {
  Id: number
  Name: string
  Cover: string
  Level: number
  ZeroCount: number
  CurrentPrice: number
  Amount: number
  SellPrice: number
  SellAmount: number
  FinancePrice: number
}

/** 道具项 */
export type TinygrailItemRaw = {
  Id: number
  Name: string
  Icon: string
  Line: string
  Amount: number
  Last: string
}

/** 魔法道具返回 */
export type TinygrailMagicValue =
  | string
  | {
      Name: string
      Amount: number
      CurrentPrice: number
    }

/** 搜索项 */
export type TinygrailSearchItem = {
  Id: number
  Name: string
  ICO: string
  Level: number
}

/** 我的买单 / 卖单项 */
export type TinygrailOrderListItem = TinygrailCharacter & {
  UserTotal?: number
  UserAmount?: number
}

/** 我的拍卖项 */
export type TinygrailAuctionItem = {
  Id: number
  CharacterId: number
  Icon: string
  Name: string
  Level: number
  MarketValue: number
  Total: number
  Rate: number
  State: number
  Type: number
  Price: number
  Amount: number
  Bid: number
  Start: string
}

/** 本周竞拍状态 */
export type TinygrailAuctionStatusItem = {
  CharacterId: number
  State: number
  Type: number
}

/** 上周拍卖记录 */
export type TinygrailAuctionHistoryItem = {
  CharacterId: number
  Username: string
  Nickname: string
  Bid: number
  Price: number
  Amount: number
  State: number
}

/** 角色用户连接项 */
export type TinygrailUserLinkItem = {
  LinkId: number
  CharacterId: number
  CharacterName: string
  Name: string
  Nickname: string
  Assets: number
  Avatar?: string
  Cover?: string
  Level?: number
  Sacrifices?: number
}

/** 用户 ICO 项 */
export type TinygrailUserIcoItem = {
  CharacterId: number
  Name: string
  Icon: string
  End: string
  Total: number
  State: number
}

/** ICO 参与者项 */
export type TinygrailInitialUserItem = {
  InitialId: number
  Avatar: string
  UserId: string
  State: number
  NickName: string
  Name: string
  Amount: number
  LastIndex: number
  Begin: string
  End: string
}

/** ICO 详情 */
export type TinygrailIcoDetail = {
  Amount: number
  [key: string]: unknown
}

/** 删除投票项 */
export type TinygrailKillVote = Record<string, unknown>

/** 角色成交记录项 */
export type TinygrailTradeHistoryItem = {
  CharacterId: number
  Name: string
  TradeTime: string
  Seller: string
  SellerName: string
  SellerIp: string
  Buyer: string
  BuyerName: string
  BuyerIp: string
  Price: number
  Amount: number
}

/** 资产榜用户 */
export type TinygrailWealthPlayerRaw = {
  Name: string
  Nickname: string
  Avatar: string
  Assets: number
  Share: number
  Tax: number
  Balance: number
  Frozen: number
  Stocks: number
  Temples: number
  StockDividend: number
  TempleDividend: number
  TaxReturn: number
  AssetRank: number
  DividendRank: number
  LastIndex: number | null
}

/** 资产榜 */
export type TinygrailWealthResult = {
  Updated: string
  MaxDividend: number
  Mine: TinygrailWealthPlayerRaw | null
  Funds: {
    Bids: number
    Ico: number
    Auctions: number
  }
  Items: TinygrailWealthPlayerRaw[]
}

/** 资产榜明细 */
export type TinygrailWealthMineResult = {
  Updated: string
  Owner: string
  Total: number
  PageSize: number
  Items: {
    Id: number
    Name: string
    Quantity: number
    Price: number
    Value: number
  }[]
}

/** OSS 上传签名 */
export type TinygrailOssSignature = {
  Key: string
  Sign: string
  Date: string
}
