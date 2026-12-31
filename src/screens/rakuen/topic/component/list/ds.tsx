/*
 * @Author: czy0729
 * @Date: 2024-01-03 22:15:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:00:00
 */
import { keyExtractor } from '@utils'
import Top from '../top'

export const LISTVIEW_PROPS = {
  keyExtractor,
  scrollEventThrottle: 16,
  initialNumToRender: 120,
  maxToRenderPerBatch: 120,
  updateCellsBatchingPeriod: 120,
  scrollToTop: true,
  keyboardDismissMode: 'none',
  keyboardShouldPersistTaps: 'always',
  ListHeaderComponent: <Top />
} as const

export const VIEWABILITY_CONFIG = {
  waitForInteraction: true,
  viewAreaCoveragePercentThreshold: 95
} as const
