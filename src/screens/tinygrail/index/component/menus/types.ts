/*
 * @Author: czy0729
 * @Date: 2025-05-14 14:53:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-02-07 08:00:24
 */
import type { Paths } from '@types'
import type { GrailGlyphName } from '@tinygrail/ui'

export type Destination = {
  title: string
  pathname: Paths
}

export type TradeType = 'bid' | 'asks' | 'auction'

export type Tool = Destination & { icon: GrailGlyphName }
