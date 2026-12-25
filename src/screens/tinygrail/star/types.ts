/*
 * @Author: czy0729
 * @Date: 2022-11-09 06:48:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 04:40:00
 */
import type { Navigation } from '@types'
import type { BANDS } from './ds'
import type Store from './store'

export type StoreType = InstanceType<typeof Store>

export type Ctx = {
  $: StoreType
  navigation?: Navigation
}

export type Band = (typeof BANDS)[number]
export type BandKey = Band['key']
export type LabelKey = '全局' | '持仓'

export type HoldingInfo = {
  /** 流动持股数 */
  shares: number

  /** 固定资产 / 献祭数 */
  sacrifices: number
}
