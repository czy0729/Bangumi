/*
 * @Author: czy0729
 * @Date: 2024-03-04 18:32:18
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 03:55:00
 */
import type { Destination, Tool, TradeType } from '../menus/types'

export type Props =
  | (Destination & { kind: 'trade'; config?: { type: TradeType }; count?: number })
  | (Tool & { kind: 'discover' })
