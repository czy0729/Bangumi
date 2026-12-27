/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 容器驱动的布局组件：Layout / Container / Grid / SplitView
 */
import Layout from './layout'

export { Layout }
export { default as Container } from './container'
export { default as Grid } from './grid'
export { default as SplitView } from './split-view'
export { useLayout, useLayoutSize } from './hooks'
export {
  getBreakpoint,
  getContainerMetrics,
  getGridMetrics,
  getLayoutMetrics,
  getSplitMetrics
} from './utils'
export {
  BREAKPOINT_EXPANDED,
  BREAKPOINT_MEDIUM,
  CONTAINER_MAX_WIDTH,
  GRID_GAP,
  GRID_MIN_ITEM_WIDTH,
  LAYOUT_GUTTER,
  SPLIT_BREAKPOINT,
  SPLIT_DIVIDER_WIDTH,
  SPLIT_LEFT_WIDTH,
  SPLIT_MIN_RIGHT_WIDTH
} from './ds'
export type {
  ContainerMetrics,
  ContainerMetricsInput,
  ContainerProps,
  ContainerVariant,
  GridMetrics,
  GridMetricsInput,
  GridProps,
  GridRenderInfo,
  LayoutBreakpoint,
  LayoutMetrics,
  LayoutProps,
  SplitMetrics,
  SplitMetricsInput,
  SplitViewProps
} from './types'

export default Layout
