/*
 * @Author: czy0729
 * @Date: 2023-04-06 05:46:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 10:29:54
 */
import { ONAIR_2026S2 } from './2026S2'
import { ONAIR_2026S3 } from './2026S3'
import { ONAIR_2026S4 } from './2026S4'
import { ONAIR_2027S1 } from './2027S1'

import type { OnAirItem } from './types'

/** 每日放送元数据 */
export const ON_AIR = {
  ...ONAIR_2026S2,
  ...ONAIR_2026S3,
  ...ONAIR_2026S4,
  ...ONAIR_2027S1
} as Record<string, OnAirItem>

/** 搜索页额外预搜索数据 */
export const SEARCH_SUBSTRINGS = {
  ...ONAIR_2027S1,
  ...ONAIR_2026S4
} as const
