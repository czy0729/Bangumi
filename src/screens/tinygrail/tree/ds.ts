/*
 * @Author: czy0729
 * @Date: 2024-11-20 08:57:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 资产分析范围、指标与操作
 */
import {
  TINYGRAIL_ASSETS_TYPE,
  TINYGRAIL_CALCULATE_TEMPLE_TYPE,
  TINYGRAIL_CALCULATE_TYPE
} from '@constants'

import type { Loaded, TinygrailCalculateType, TinygrailItem } from '@types'
import type { Scope } from './types'

export const TINYGRAIL_VALHALL_ID = 'valhalla@tinygrail.com'
export const NAMESPACE = 'ScreenTinygrailTree'
export const HM = ['tinygrail/tree', 'TinygrailTree'] as const
export const SCOPES = TINYGRAIL_ASSETS_TYPE.map(item => item.label)
export const METRICS = TINYGRAIL_CALCULATE_TYPE.map(item => item.label)
export const TEMPLE_METRICS = TINYGRAIL_CALCULATE_TEMPLE_TYPE.map(item => item.label)
export const ACTIONS = ['人物资料', 'K线', '买入', '卖出', '资产重组', '隐藏'] as const
export const LOW_VALUE = 100

export const EXCLUDE_STATE = {
  loading: false,
  quoting: false,
  failed: false,
  stocks: [] as TinygrailItem[],
  temples: [] as TinygrailItem[],
  hidden: [] as number[],
  hideLow: false,
  _loaded: false as Loaded
}

export const STATE = {
  ...EXCLUDE_STATE,
  type: 'all' as Scope,
  calculateType: 'rateWeek' as TinygrailCalculateType
}
