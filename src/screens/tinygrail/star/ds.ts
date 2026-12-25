/*
 * @Author: czy0729
 * @Date: 2024-03-09 05:08:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 05:45:00
 */
import { SPACE } from '@tinygrail/ui/theme'
import type { Loaded } from '@types'
import type { LabelKey } from './types'

/** 网格列间与行间统一间距 */
export const GRID_GAP = SPACE.block

export const COMPONENT = 'TinygrailStar'

export const NAMESPACE = `Screen${COMPONENT}` as const

/** 指数生成 2025/04/13 */
export const STAR_INDEX_WEIGHT = 2260

/** 每行 3 列的每页数量上限 (TOP 24 一档) */
export const THREE_COLUMN_LIMIT = 24

/** 名次分区 (与 /chara/babel/{page}/{limit} 参数对应) */
export const BANDS = [
  { key: 'top24', title: 'TOP 24', page: 1, limit: 24 },
  { key: 'rank100', title: '100', page: 1, limit: 100 },
  { key: 'rank200', title: '200', page: 2, limit: 100 },
  { key: 'rank300', title: '300', page: 3, limit: 100 },
  { key: 'rank400', title: '400', page: 4, limit: 100 },
  { key: 'rank500', title: '500', page: 5, limit: 100 }
] as const

export const BAND_KEYS = BANDS.map(item => item.key)

export const EXCLUDE_STATE = {
  label: '全局' as LabelKey,
  showLogs: false,
  error: false,
  holdingError: false
}

export const STATE = {
  page: 1,
  limit: 100,
  sort: '',
  direction: '' as '' | 'up' | 'down',
  lastStarIndexWeight: STAR_INDEX_WEIGHT,
  starIndexWeight: STAR_INDEX_WEIGHT,
  ...EXCLUDE_STATE,
  _loaded: false as Loaded
}
