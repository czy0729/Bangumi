/*
 * @Author: czy0729
 * @Date: 2022-07-21 19:50:47
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-29 06:29:19
 */
import type { Rank } from '@stores/tag/types'
import type { GetRouteParams, Override, RouteRank, WithNavigation } from '@types'
import type Store from './store'
import type { DEFAULT_FILTERS, STATE } from './store/ds'

export type Ctx = WithNavigation<{
  $: InstanceType<typeof Store>
}>

export type Params = GetRouteParams<RouteRank>

export type RankOptions = Pick<
  typeof STATE,
  keyof typeof DEFAULT_FILTERS | 'list' | 'pagination' | 'fixed' | 'fixedPagination' | 'collected'
>

export type ComputedRank = Override<
  Rank,
  {
    /** x18 过滤数量 */
    _filter?: string | number
  }
>

export type SnapshotId = `rank_v2_${string}`

/** 排行榜类型 (SUBJECT_TYPE label) */
export type RankType = 'anime' | 'book' | 'game' | 'music' | 'real'

/** 云快照数据 (完整 Rank 结构 + 上传时间戳) */
export type OtaSnapshot = Override<
  Rank,
  {
    /** 快照上传时间戳 */
    ts?: number
  }
>
