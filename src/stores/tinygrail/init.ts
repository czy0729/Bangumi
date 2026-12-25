/*
 * @Author: czy0729
 * @Date: 2019-08-24 23:20:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 03:14:00
 */
import { LIST_EMPTY } from '@constants'

import type {
  Id,
  ListEmpty,
  Loaded,
  MonoId,
  TinygrailAssets,
  TinygrailAuctionListItem,
  TinygrailAuctionStatusModel,
  TinygrailBalanceModel,
  TinygrailBoardMember,
  TinygrailCharaAssets,
  TinygrailDepthModel,
  TinygrailInitialItem,
  TinygrailItem,
  TinygrailKline,
  TinygrailMyCharaAssets,
  TinygrailMyTemple,
  TinygrailRedPacketLogItem,
  TinygrailRefineTempleItem,
  TinygrailRichItem,
  TinygrailRichSort,
  TinygrailStarLogItem,
  TinygrailTopWeekHistoryItem,
  TinygrailTopWeekItem,
  TinygrailUserItem,
  TinygrailUserLogs,
  TinygrailValhallCharaModel,
  TinygrailWealth,
  UserId
} from '@types'
import type { TinygrailState } from './types'

export const NAMESPACE = 'Tinygrail'

export const INIT_CHARACTERS_ITEM: TinygrailItem = {
  /** 英灵殿数量 */
  amount: 0,

  /** 当前市场卖出数 */
  asks: 0,

  /** 当前市场买入数 */
  bids: 0,

  /** 新番加成 (周) */
  bonus: 0,

  /** 今天成交量 */
  change: 0,

  /** 当前价 */
  current: 0,

  /** 若角色当前是 ICO 状态, 返回 ICO 结束时间 */
  end: '',

  /** 涨跌幅 */
  fluctuation: 0,

  /** 若角色当前是 ICO 状态, 返回 ICO 的 ID */
  icoId: 0,

  /** 头像 */
  icon: '',

  /** 角色 MonoId */
  id: 0,

  /** 最近交易时间 */
  lastDeal: '',

  /** 最近挂单时间 */
  lastOrder: '',

  /** 角色等级 */
  level: undefined,

  /** 总市值 */
  marketValue: 0,

  /** 人物 ID */
  monoId: 0,

  /** 人物中文名 */
  name: '',

  /** 英灵殿底价 */
  price: 0,

  /** 通天塔等级 */
  rank: 0,

  /** 基本股息 */
  rate: 0,

  /** 通天塔星之力 */
  starForces: 0,

  /** 你转换的星之力 */
  userStarForces: 0,

  /** 通天塔星星 */
  stars: 0,

  /** 发行量 */
  total: 0,

  /** 不详 */
  type: 0,

  /** 若角色当前是 ICO 状态, 返回当前参与 ICO 人数 */
  users: 0,

  /** 当前用户持有数 */
  userAmount: 0,

  /** 献祭数目 */
  sa: 0,

  /** 上市时间 */
  listedDate: '',

  /** 萌王次数 */
  crown: 0,

  /** 条目 ID */
  subjectId: 0,

  /** 条目名 */
  subjectName: '',

  /** 退市 */
  st: 0
} as const

export const INIT_RICH: Record<TinygrailRichSort, ListEmpty<TinygrailRichItem>> = {
  '1/50': LIST_EMPTY as ListEmpty<TinygrailRichItem>,
  '2/50': LIST_EMPTY as ListEmpty<TinygrailRichItem>,
  '1/100': LIST_EMPTY as ListEmpty<TinygrailRichItem>
}

export const INIT_WEALTH: TinygrailWealth = {
  updated: '',
  maxDividend: 0,
  mine: null,
  funds: null,
  list: [],
  _loaded: 0
}

export const INIT_KLINE_ITEM: TinygrailKline = {
  id: 0,
  data: []
}

export const INIT_DEPTH_ITEM: TinygrailDepthModel = {
  id: 0,
  asks: [],
  bids: []
}

export const INIT_ASSETS: TinygrailAssets = {
  id: 0, // 当前用户 ID
  balance: 0,
  assets: 0,
  lastIndex: 0,
  _loaded: 0
}

export const INIT_CHARA_ASSETS: TinygrailCharaAssets = {
  id: 0,
  balance: 0,
  characters: [],
  initials: []
}

export const INIT_USER_LOGS: TinygrailUserLogs = {
  id: 0,
  amount: 0,
  balance: 0,
  askHistory: [],
  asks: [],
  bidHistory: [],
  bids: [],
  sacrifices: 0
}

export const INIT_MY_CHARA_ASSETS: TinygrailMyCharaAssets = {
  chara: LIST_EMPTY as ListEmpty<TinygrailItem>,
  ico: LIST_EMPTY as ListEmpty<TinygrailItem>
}

// 当前拍卖状态
export const INIT_AUCTION_STATUS: TinygrailAuctionStatusModel = {
  state: 0, // 人数
  type: 0 // 股数
}

export const STATE: TinygrailState = {
  /** 授权 cookie */
  cookie: '',

  /** 用户唯一标识 */
  hash: '',

  /** 全局人物数据 */
  characters: {} as Record<Id, TinygrailItem>,

  /** 最高市值 */
  mvc: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 最大涨幅 */
  mrc: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 最大跌幅 */
  mfc: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** ICO 最多资金 */
  mvi: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** ICO 最高人气 */
  mpi: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** ICO 最近活跃 */
  rai: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** ICO 即将结束 */
  mri: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 最近活跃 */
  recent: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 新番市值 */
  tnbc: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 新番活跃 */
  nbc: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 最高股息 */
  msrc: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 精炼排行 */
  refine_temple: LIST_EMPTY as ListEmpty<TinygrailRefineTempleItem>,

  /** 番市首富 */
  rich: {
    ...INIT_RICH
  },

  /** 财富榜 */
  wealth: {
    assets: INIT_WEALTH,
    dividend: INIT_WEALTH
  },

  /** K线 */
  kline: {},

  /** 深度图 */
  depth: {},

  /** 用户资产 */
  assets: INIT_ASSETS,

  /** 其他用户资产 */
  userAssets: {} as Record<UserId, TinygrailAssets>,

  /** 用户资产概览信息 */
  charaAssets: {} as Record<UserId, TinygrailCharaAssets>,

  /** 我的挂单和交易记录 */
  userLogs: {} as Record<string, TinygrailUserLogs>,

  /** 我的买单 */
  bid: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 我的买单映射 <人物 ID, index> */
  bidMap: {} as Record<Id, number>,

  /** 我的卖单 */
  asks: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 我的卖单映射 <人物 ID, index> */
  asksMap: {} as Record<Id, number>,

  /** 我的持仓 */
  myCharaAssets: INIT_MY_CHARA_ASSETS,

  /** 资金日志 */
  balance: LIST_EMPTY as ListEmpty<TinygrailBalanceModel>,

  /** 记录所有角色的头像 (用于没有头像的列表) */
  iconsCache: {} as Record<Id, string>,

  /** ICO 参与者 */
  initial: {} as Record<Id, ListEmpty<TinygrailInitialItem>>,

  /** 董事会 */
  users: {} as Record<MonoId, ListEmpty<TinygrailBoardMember> & { total?: number }>,

  /** 角色奖池 */
  charaPool: {} as Record<MonoId, number>,

  /** 用户圣殿 */
  temple: {} as Record<UserId, ListEmpty<TinygrailItem>>,

  /** 用户所有角色信息 */
  charaAll: {} as Record<UserId, ListEmpty<TinygrailItem>>,

  /** 我的圣殿 */
  myTemple: {} as Record<Id, TinygrailMyTemple>,

  /** 角色圣殿 */
  charaTemple: {} as Record<Id, ListEmpty<TinygrailMyTemple>>,

  /** 可拍卖信息 */
  valhallChara: {} as Record<Id, TinygrailValhallCharaModel>,

  /** 上周拍卖记录 */
  auctionList: {} as Record<Id, ListEmpty<TinygrailAuctionListItem>>,

  /** 英灵殿 */
  valhallList: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 我的道具 */
  items: LIST_EMPTY as ListEmpty<TinygrailUserItem>,

  /** 我的拍卖 */
  auction: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 我的拍卖映射 <人物 ID, index> */
  auctionMap: {} as Record<Id, number>,

  /** 当前拍卖状态 */
  auctionStatus: {} as Record<Id, TinygrailAuctionStatusModel>,

  /** 角色发行价 */
  issuePrice: {} as Record<Id, number>,

  /** 最近圣殿 */
  templeLast: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 每周萌王 */
  topWeek: LIST_EMPTY as ListEmpty<TinygrailTopWeekItem>,

  /** 历史萌王 */
  topWeekHistory: {} as Record<number, ListEmpty<TinygrailTopWeekHistoryItem>>,

  /** 检测用户有多少圣殿 */
  templeTotal: {} as Record<UserId, number>,

  /** 检测用户有多少角色 */
  charaTotal: {} as Record<UserId, number>,

  /** 红包记录 */
  redPacketLog: {} as Record<UserId, ListEmpty<TinygrailRedPacketLogItem>>,

  /** 卖一推荐 */
  advanceList: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 买一推荐 */
  advanceBidList: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 竞拍推荐 */
  advanceAuctionList: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 竞拍推荐 (按固定资产) */
  advanceAuctionList2: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 献祭推荐 */
  advanceSacrificeList: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 低价股 */
  advanceState: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 角色本地收藏 */
  collected: {} as Record<Id, number>,

  /** 通天塔(α) */
  star: {} as Record<string, ListEmpty<TinygrailItem>>,

  /** 通天塔(α)记录 */
  starLogs: LIST_EMPTY as ListEmpty<TinygrailStarLogItem>,

  /** 幻想乡 */
  fantasy: LIST_EMPTY as ListEmpty<TinygrailItem>,

  /** 股息预测 */
  test: {
    Daily: 0,
    Share: 0,
    Tax: 0,
    Temples: 0,
    Total: 0,
    _loaded: 0 as Loaded
  },

  /** 为谁设置塔图 */
  pic: {
    monoId: '' as MonoId,
    name: ''
  },

  /** @deprecated */
  _webview: true,

  /** StockPreview 展开/收起 */
  _stockPreview: false
}

export const LOADED = {
  advanceAuctionList2: false,
  advanceAuctionList: false,
  advanceBidList: false,
  advanceList: false,
  advanceSacrificeList: false,
  advanceState: false,
  asks: false,
  assets: false,
  auction: false,
  balance: false,
  bid: false,
  charaAll: false,
  charaAssets: false,
  charaTemple: false,
  characters: false,
  collected: false,
  cookie: false,
  depth: false,
  fantasy: false,
  hash: false,
  iconsCache: false,
  issuePrice: false,
  items: false,
  kline: false,
  mvi: false,
  myCharaAssets: false,
  myTemple: false,
  nbc: false,
  recent: false,
  redPacketLog: false,
  refine_temple: false,
  rich: false,
  star: false,
  temple: false,
  test: false,
  topWeek: false,
  userLogs: false,
  valhallList: false
}
