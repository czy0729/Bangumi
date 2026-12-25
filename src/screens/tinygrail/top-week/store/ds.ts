/*
 * @Author: czy0729
 * @Date: 2025-07-26 21:21:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 09:20:00
 */
import { COMPONENT } from '../ds'

import type { Loaded } from '@types'

export const NAMESPACE = `Screen${COMPONENT}` as const

export const EXCLUDE_STATE = {
  /** 上一期 */
  prev: 0,

  /** 接口未带塔图时补取到的角色塔图 */
  covers: {} as Record<number, string>
}

export const STATE = {
  ...EXCLUDE_STATE,

  /** 页面初始化完成 */
  _loaded: false as Loaded
}
