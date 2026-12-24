/*
 * @Author: czy0729
 * @Date: 2026-12-24 03:14:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 03:14:00
 *
 * 小圣杯接口通用响应、分页与公共联合类型
 */

/** 小圣杯接口统一响应信封 */
export type TinygrailResponse<T = unknown> = {
  /** 0 成功, 非 0 失败 */
  State: number

  /** 业务数据 */
  Value: T

  /** 失败提示文案 */
  Message?: string
}

/** 标准分页容器 */
export type TinygrailPaged<T> = {
  /** 当前页数据 */
  Items: T[]

  /** 当前页码（未使用） */
  CurrentPage: number

  /** 总页数（未使用） */
  TotalPages: number

  /** 总条数 */
  TotalItems: number

  /** 每页条数（未使用） */
  ItemsPerPage: number
}

/** 用户交易记录分页 */
export type TinygrailHistoryPaged<T> = TinygrailPaged<T> & {
  /** 查询快照 Id（未使用） */
  SnapshotId: string | number

  /** 是否有下一页（未使用） */
  HasNextPage: boolean

  /** 统计是否进行中（未使用） */
  CountPending: boolean

  /** 统计是否完成（未使用） */
  CountReady: boolean

  /** 统计是否命中缓存（未使用） */
  CountCached: boolean
}

/** 行情列表类型 */
export type TinygrailListType =
  /** 最高市值 */
  | 'mvc'

  /** 最大涨幅 */
  | 'mrc'

  /** 最大跌幅 */
  | 'mfc'

  /** ICO 最多资金 */
  | 'mvi'

  /** ICO 最高人气 */
  | 'mpi'

  /** ICO 最近活跃 */
  | 'rai'

  /** ICO 即将结束 */
  | 'mri'

  /** 最近活跃 */
  | 'recent'

  /** 新番市值 */
  | 'tnbc'

  /** 新番活跃 */
  | 'nbc'

  /** 最高股息 */
  | 'msrc'

/** 页面状态中的列表 key */
export type TinygrailStateListKey =
  /** 行情列表 */
  | TinygrailListType

  /** 我的买单 */
  | 'bid'

  /** 我的卖单 */
  | 'asks'

  /** 我的拍卖 */
  | 'auction'

/** 番市首富排序 */
export type TinygrailRichSort =
  /** 第 1 页，50 条 */
  | '1/50'

  /** 第 2 页，50 条 */
  | '2/50'

  /** 第 1 页，100 条 */
  | '1/100'

/** 财富榜排序 */
export type TinygrailWealthSort =
  /** 资产排名 */
  | 'assets'

  /** 最高股息 */
  | 'dividend'

/** 道具类型 */
export type TinygrailMagicType =
  /** 混沌魔方 */
  | 'chaos'

  /** 虚空道标 */
  | 'guidepost'

  /** 星光碎片 */
  | 'stardust'

  /** 闪光结晶 */
  | 'starbreak'

  /** 鲤鱼之眼 */
  | 'fisheye'

  /** 精炼 */
  | 'refine'

/** 魔法道具返回 */
export type TinygrailMagicValue =
  /** 提示文案 */
  | string
  | {
      /** 名称 */
      Name: string

      /** 数量 */
      Amount: number

      /** 当前价格 */
      CurrentPrice: number
    }
