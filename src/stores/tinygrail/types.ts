/*
 * @Author: czy0729
 * @Date: 2022-10-28 21:44:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 03:14:00
 *
 * 小圣杯 store 内部状态与私有类型
 */
import type {
  Id,
  ListEmpty,
  MonoId,
  RefinePayload,
  TinygrailAssets,
  TinygrailAuctionListItem,
  TinygrailAuctionStatusModel,
  TinygrailBalanceModel,
  TinygrailBoardMembers,
  TinygrailCharaAssets,
  TinygrailDepthModel,
  TinygrailInitialItem,
  TinygrailItem,
  TinygrailKline,
  TinygrailMyCharaAssets,
  TinygrailMyTemple,
  TinygrailPic,
  TinygrailRedPacketLogItem,
  TinygrailRefineTempleItem,
  TinygrailRichItem,
  TinygrailRichSort,
  TinygrailStarLogItem,
  TinygrailTestModel,
  TinygrailTopWeekHistoryItem,
  TinygrailTopWeekItem,
  TinygrailUserItem,
  TinygrailUserLogs,
  TinygrailValhallCharaModel,
  TinygrailWealth,
  TinygrailWealthSort,
  UserId
} from '@types'

/** 精炼接口原始响应 */
export type RefineResponse = {
  /** 响应数据（对象或纯文本） */
  data: RefinePayload | string

  /** 底层请求对象 */
  request?: {
    /** 原始响应文本 */
    _response?: string

    /** 原始响应文本 */
    responseText?: string
  }
}

/** 精炼请求错误 */
export type RefineRequestError = Error & {
  /** 失败后是否需要刷新面板核对服务端状态 */
  needsRefresh?: boolean
}

/** 小圣杯 store 状态 */
export type TinygrailState = {
  /** 授权 cookie */
  cookie: string

  /** 用户唯一标识 */
  hash: string

  /** 全局人物数据 */
  characters: Record<Id, TinygrailItem>

  /** 最高市值 */
  mvc: ListEmpty<TinygrailItem>

  /** 最大涨幅 */
  mrc: ListEmpty<TinygrailItem>

  /** 最大跌幅 */
  mfc: ListEmpty<TinygrailItem>

  /** ICO 最多资金 */
  mvi: ListEmpty<TinygrailItem>

  /** ICO 最高人气 */
  mpi: ListEmpty<TinygrailItem>

  /** ICO 最近活跃 */
  rai: ListEmpty<TinygrailItem>

  /** ICO 即将结束 */
  mri: ListEmpty<TinygrailItem>

  /** 最近活跃 */
  recent: ListEmpty<TinygrailItem>

  /** 新番市值 */
  tnbc: ListEmpty<TinygrailItem>

  /** 新番活跃 */
  nbc: ListEmpty<TinygrailItem>

  /** 最高股息 */
  msrc: ListEmpty<TinygrailItem>

  /** 精炼排行 */
  refine_temple: ListEmpty<TinygrailRefineTempleItem>

  /** 番市首富 */
  rich: Record<TinygrailRichSort, ListEmpty<TinygrailRichItem>>

  /** 财富榜 */
  wealth: Record<TinygrailWealthSort, TinygrailWealth>

  /** K线 */
  kline: Record<string, TinygrailKline>

  /** 深度图 */
  depth: Record<string, TinygrailDepthModel>

  /** 用户资产 */
  assets: TinygrailAssets

  /** 其他用户资产 */
  userAssets: Record<UserId, TinygrailAssets>

  /** 用户资产概览信息 */
  charaAssets: Record<UserId, TinygrailCharaAssets>

  /** 我的挂单和交易记录 */
  userLogs: Record<string, TinygrailUserLogs>

  /** 我的买单 */
  bid: ListEmpty<TinygrailItem>

  /** 我的买单映射 <人物 ID, index> */
  bidMap: Record<Id, number>

  /** 我的卖单 */
  asks: ListEmpty<TinygrailItem>

  /** 我的卖单映射 <人物 ID, index> */
  asksMap: Record<Id, number>

  /** 我的持仓 */
  myCharaAssets: TinygrailMyCharaAssets

  /** 资金日志 */
  balance: ListEmpty<TinygrailBalanceModel>

  /** 记录所有角色的头像 (用于没有头像的列表) */
  iconsCache: Record<Id, string>

  /** ICO 参与者 */
  initial: Record<Id, ListEmpty<TinygrailInitialItem>>

  /** 董事会 */
  users: Record<MonoId, TinygrailBoardMembers>

  /** 角色奖池 */
  charaPool: Record<MonoId, number>

  /** 用户圣殿 */
  temple: Record<UserId, ListEmpty<TinygrailItem>>

  /** 用户所有角色信息 */
  charaAll: Record<UserId, ListEmpty<TinygrailItem>>

  /** 我的圣殿 */
  myTemple: Record<Id, TinygrailMyTemple>

  /** 角色圣殿 */
  charaTemple: Record<Id, ListEmpty<TinygrailMyTemple>>

  /** 可拍卖信息 */
  valhallChara: Record<Id, TinygrailValhallCharaModel>

  /** 上周拍卖记录 */
  auctionList: Record<Id, ListEmpty<TinygrailAuctionListItem>>

  /** 英灵殿 */
  valhallList: ListEmpty<TinygrailItem>

  /** 我的道具 */
  items: ListEmpty<TinygrailUserItem>

  /** 我的拍卖 */
  auction: ListEmpty<TinygrailItem>

  /** 我的拍卖映射 <人物 ID, index> */
  auctionMap: Record<Id, number>

  /** 当前拍卖状态 */
  auctionStatus: Record<Id, TinygrailAuctionStatusModel>

  /** 角色发行价 */
  issuePrice: Record<Id, number>

  /** 最近圣殿 */
  templeLast: ListEmpty<TinygrailItem>

  /** 每周萌王 */
  topWeek: ListEmpty<TinygrailTopWeekItem>

  /** 历史萌王 */
  topWeekHistory: Record<number, ListEmpty<TinygrailTopWeekHistoryItem>>

  /** 检测用户有多少圣殿 */
  templeTotal: Record<UserId, number>

  /** 检测用户有多少角色 */
  charaTotal: Record<UserId, number>

  /** 红包记录 */
  redPacketLog: Record<UserId, ListEmpty<TinygrailRedPacketLogItem>>

  /** 卖一推荐 */
  advanceList: ListEmpty<TinygrailItem>

  /** 买一推荐 */
  advanceBidList: ListEmpty<TinygrailItem>

  /** 竞拍推荐 */
  advanceAuctionList: ListEmpty<TinygrailItem>

  /** 竞拍推荐 (按固定资产) */
  advanceAuctionList2: ListEmpty<TinygrailItem>

  /** 献祭推荐 */
  advanceSacrificeList: ListEmpty<TinygrailItem>

  /** 低价股 */
  advanceState: ListEmpty<TinygrailItem>

  /** 角色本地收藏 */
  collected: Record<Id, number>

  /** 通天塔(α) */
  star: Record<string, ListEmpty<TinygrailItem>>

  /** 通天塔(α)记录 */
  starLogs: ListEmpty<TinygrailStarLogItem>

  /** 幻想乡 */
  fantasy: ListEmpty<TinygrailItem>

  /** 股息预测 */
  test: TinygrailTestModel

  /** 为谁设置塔图 */
  pic: TinygrailPic

  /** @deprecated */
  _webview: boolean

  /** StockPreview 展开/收起 */
  _stockPreview: boolean
}