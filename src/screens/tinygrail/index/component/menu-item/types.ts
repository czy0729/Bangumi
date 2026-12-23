/*
 * @Author: czy0729
 * @Date: 2024-03-04 18:32:18
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-02-07 07:59:44
 */
import type { Destination, Tool, TradeType } from '../menus/types'

export type Props =
  | (Destination & { kind: 'trade'; config?: { type: TradeType }; count?: number })
  | (Destination & { kind: 'search' })
  | (Tool & { kind: 'tool' | 'discover' })
