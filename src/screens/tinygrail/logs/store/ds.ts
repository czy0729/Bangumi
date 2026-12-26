/*
 * @Author: czy0729
 * @Date: 2025-04-20 16:18:33
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 21:30:00
 */
import { COMPONENT, ITEMS_DS, TABS } from '../ds'

import type { Loaded } from '@types'
import type { ItemsType } from '../types'

export const NAMESPACE = `Screen${COMPONENT}` as const

export const EXCLUDE_STATE = {}

/** 页签顺序版本, 用于迁移旧持久化 page */
export const TABS_VERSION = 2

/** 0 全部 / 1 道具 / 2 圣殿 / 3 ICO / 4 卖出 / 5 买入 / 6 竞拍 / 7 分红 */
export function normalizePage(page: unknown, version?: number) {
  const max = TABS.length - 1
  const value = Number.isInteger(page) ? (page as number) : 0
  if (version !== TABS_VERSION) {
    if (value === 2) return TABS.findIndex(item => item.key === 'temple')
    if (value === 7) return TABS.findIndex(item => item.key === 'temple')
    if (value === 8) return TABS.findIndex(item => item.key === 'award')
  }
  return Math.min(Math.max(value, 0), max)
}

export const STATE = {
  ...EXCLUDE_STATE,

  page: 0,

  /** 页签顺序版本 */
  tabsVersion: TABS_VERSION,

  /** 前往路由 */
  go: '卖出',

  /** 过滤道具类型 */
  itemsType: ITEMS_DS[0] as ItemsType,

  _loaded: false as Loaded,

  /** 首次加载失败 */
  _error: false
}
