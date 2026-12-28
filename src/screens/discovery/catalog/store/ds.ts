/*
 * @Author: czy0729
 * @Date: 2023-12-17 08:17:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-11 12:00:00
 *
 * 缓存命名空间与状态初始值
 */
import { _ } from '@stores'
import { COMPONENT, FILTER_KEY_DS, FILTER_TYPE_DS, FILTER_YEAR_DS, TYPE_DS } from '../ds'

import type { Loaded } from '@types'
import type { FilterType, FilterYear, TypeType } from '../types'

export const NAMESPACE = `Screen${COMPONENT}` as const

export const RESET_STATE = {
  /** 目录设置面板 */
  showOptions: false,

  /** 可视范围底部 y */
  visibleBottom: _.window.height
}

export const EXCLUDE_STATE = {
  ...RESET_STATE,

  /** 是否加载 catalog */
  loadedCatalog: false
}

export const STATE = {
  ...EXCLUDE_STATE,

  /** 列表类型 */
  type: TYPE_DS[0].key as TypeType,
  page: 1,
  show: true,
  ipt: '1',

  /** 筛选条目类型 */
  filterType: FILTER_TYPE_DS[0] as FilterType,

  /** 筛选时间 */
  filterYear: FILTER_YEAR_DS[1] as FilterYear,

  /** 预设或搜索页传入的关键字 */
  filterKey: FILTER_KEY_DS[0][0] as string,

  /** 是否锁定筛选 */
  fixedFilter: true,

  /** 是否锁定分页器 */
  fixedPagination: true,

  /** 页面初始化完成 */
  _loaded: false as Loaded
}
