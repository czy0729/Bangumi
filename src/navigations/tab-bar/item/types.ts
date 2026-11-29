/*
 * @Author: czy0729
 * @Date: 2025-03-06 17:43:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-30 12:00:00
 */
import type { Navigation } from '@types'
import type { BottomTab, State } from '../types'

export type Props = {
  navigation: Navigation
  route: State['routes'][number]
  length: number
  config: BottomTab
  isFocused: boolean
}
