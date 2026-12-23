/*
 * @Author: czy0729
 * @Date: 2021-03-05 14:43:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:34:04
 */
import { COMPONENT } from '../ds'

import type { Loaded } from '@types'

export const NAMESPACE = `Screen${COMPONENT}` as const

export const STATE = {
  page: 0,

  /** 卡片布局 */
  card: false,

  /** 页面初始化完成 */
  _loaded: false as Loaded
}
