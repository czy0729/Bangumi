/*
 * @Author: czy0729
 * @Date: 2026-12-11 06:45:15
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-11 06:45:15
 */
import { createContext } from 'react'

import type { Manager } from './types'

/** Portal host 向下暴露的 manager */
export const PortalContext = createContext<Manager | null>(null)
