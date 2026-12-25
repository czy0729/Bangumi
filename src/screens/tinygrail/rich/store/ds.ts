/*
 * @Author: czy0729
 * @Date: 2021-03-05 14:50:58
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:35:20
 */
import { COMPONENT } from '../ds'

import type { Loaded, TinygrailWealthSort } from '@types'
import type { WealthDetail } from '../types'

export const NAMESPACE = `Screen${COMPONENT}` as const

export const STATE = {
  page: 0,
  detail: null as WealthDetail | null,
  rulesVisible: false,
  locatePending: false,
  locateTarget: '',
  errors: {} as Partial<Record<TinygrailWealthSort, boolean>>,
  _loaded: false as Loaded
}
