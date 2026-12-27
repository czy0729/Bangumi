/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 */
import { createContext } from 'react'
import { getLayoutMetrics } from './utils'

import type { LayoutMetrics } from './types'

export const EMPTY_LAYOUT: LayoutMetrics = getLayoutMetrics(0, 0)

export const LayoutContext = createContext<LayoutMetrics>(EMPTY_LAYOUT)
