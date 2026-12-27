/*
 * @Author: czy0729
 * @Date: 2024-11-20 09:37:28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 前百首富页面常量
 */
import { TINYGRAIL_CALCULATE_RICH_TYPE } from '@constants'

import type { Loaded, TinygrailCalculateRichType, TinygrailRichItem } from '@types'

export const NAMESPACE = 'ScreenTinygrailTreeRich'

export const KEY = '1/100'

export const METRICS = TINYGRAIL_CALCULATE_RICH_TYPE.map(item => item.label)

export const ACTIONS = ['个人主页', '资产分析', '隐藏'] as const

export const EXCLUDE_STATE = {
  loading: false,
  failed: false,
  fallback: [] as TinygrailRichItem[],
  hidden: [] as string[],
  _loaded: false as Loaded
}

export const STATE = {
  ...EXCLUDE_STATE,
  calculateType: 'share' as TinygrailCalculateRichType
}

export const HM = ['tinygrail/tree-rich', 'TinygrailTreeRich'] as const
