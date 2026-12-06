/*
 * @Author: czy0729
 * @Date: 2021-03-05 14:50:58
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:35:20
 */
import { COMPONENT } from '../ds'

import type { Loaded } from '@types'
import type { Balance } from '../types'

export const NAMESPACE = `Screen${COMPONENT}` as const

export const STATE = {
  page: 0,
  balance: {
    _loaded: 0
  } as Balance,
  _loaded: false as Loaded
}
