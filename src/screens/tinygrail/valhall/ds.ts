/*
 * @Author: czy0729
 * @Date: 2024-11-20 11:24:58
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 14:10:00
 */
import type { Loaded } from '@types'

export const NAMESPACE = 'ScreenTinygrailValhall'

export const TABS = [
  {
    title: '英灵殿',
    key: 'valhall'
  },
  {
    title: '幻想乡',
    key: 'fantasy'
  }
] as const

/** 默认状态，随页面状态持久化 */
export const DEFAULT_STATE = {
  page: 0,
  level: '',
  sort: '',
  direction: '' as '' | 'up' | 'down',
  go: '资产重组'
}

export const STATE = {
  ...DEFAULT_STATE,
  _loaded: false as Loaded
}

export const HM = ['tinygrail/valhall', 'TinygrailValhall'] as const
