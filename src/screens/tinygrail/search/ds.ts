/*
 * @Author: czy0729
 * @Date: 2023-12-17 04:57:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:35:30
 */
import type { Loaded } from '@types'
import type { SearchItem } from './types'

export const NAMESPACE = 'ScreenTinygrailSearch'

export const HISTORY_MAX = 20
export const HISTORY_COLUMNS = 4
export const JUMP_EVENT = { id: '人物直达.跳转' } as const

export const EXCLUDE_STATE = {
  value: '',
  list: [] as SearchItem[],
  status: 'idle' as 'idle' | 'searching' | 'results' | 'missing' | 'error',
  opening: ''
}

export const STATE = {
  go: '卖出',
  history: [] as string[],
  ...EXCLUDE_STATE,
  _loaded: false as Loaded
}

export const HM = ['tinygrail/search', 'TinygrailSearch'] as const
