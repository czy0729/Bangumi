/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 容器驱动布局的纯计算工具
 */
import {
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

import type {
  ContainerMetrics,
  ContainerMetricsInput,
  GridMetrics,
  GridMetricsInput,
  LayoutBreakpoint,
  LayoutMetrics,
  SplitMetrics,
  SplitMetricsInput
} from './types'

/** 根据容器宽度计算布局档位 */
export function getBreakpoint(width: number): LayoutBreakpoint {
  if (width >= BREAKPOINT_EXPANDED) return 'expanded'
  if (width >= BREAKPOINT_MEDIUM) return 'medium'
  return 'compact'
}

/** 根据宽高生成布局上下文数据 */
export function getLayoutMetrics(width: number, height: number = 0): LayoutMetrics {
  const safeWidth = Math.max(0, width || 0)
  const safeHeight = Math.max(0, height || 0)

  return {
    width: safeWidth,
    height: safeHeight,
    breakpoint: getBreakpoint(safeWidth),
    measured: safeWidth > 0
  }
}

/** 计算内容容器实际留白与内容宽度 */
export function getContainerMetrics({
  width,
  variant = 'default',
  padded = true,
  maxWidth,
  gutter
}: ContainerMetricsInput): ContainerMetrics {
  const safeWidth = Math.max(0, width || 0)
  const breakpoint = getBreakpoint(safeWidth)
  const resolvedGutter = Math.max(0, gutter ?? (padded ? LAYOUT_GUTTER[breakpoint] : 0))
  const widths = CONTAINER_MAX_WIDTH[variant] ?? CONTAINER_MAX_WIDTH.default
  const variantMaxWidth: number = maxWidth ?? widths[breakpoint]
  const resolvedMaxWidth = Math.max(0, variantMaxWidth)
  const availableWidth = Math.max(0, safeWidth - resolvedGutter * 2)

  return {
    breakpoint,
    gutter: resolvedGutter,
    maxWidth: resolvedMaxWidth,
    contentWidth: Math.floor(Math.min(availableWidth, resolvedMaxWidth))
  }
}

/** 根据容器宽度与最小单元格宽度计算自动列数与单元格宽度 */
export function getGridMetrics({
  width,
  minItemWidth = GRID_MIN_ITEM_WIDTH,
  gap = GRID_GAP,
  maxColumns
}: GridMetricsInput): GridMetrics {
  const safeWidth = Math.max(0, width || 0)
  const safeMinItemWidth = Math.max(1, minItemWidth || 0)
  const safeGap = Math.max(0, gap || 0)
  const maxColumnsLimit = maxColumns && maxColumns > 0 ? Math.max(1, Math.floor(maxColumns)) : Infinity

  if (!safeWidth) {
    return { columns: 1, itemWidth: 0, gap: safeGap }
  }

  const fitColumns = Math.floor((safeWidth + safeGap) / (safeMinItemWidth + safeGap))
  const columns = Math.max(1, Math.min(maxColumnsLimit, fitColumns))
  const itemWidth = Math.max(
    0,
    Math.floor((safeWidth - (columns - 1) * safeGap) / columns)
  )

  return {
    columns,
    itemWidth,
    gap: safeGap
  }
}

/** 计算左右双栏宽度，窄容器返回单栏 */
export function getSplitMetrics({
  width,
  breakpoint = SPLIT_BREAKPOINT,
  leftWidth = SPLIT_LEFT_WIDTH,
  minRightWidth = SPLIT_MIN_RIGHT_WIDTH,
  dividerWidth = SPLIT_DIVIDER_WIDTH
}: SplitMetricsInput): SplitMetrics {
  const safeWidth = Math.max(0, width || 0)
  const safeBreakpoint = Math.max(0, breakpoint || 0)
  const safeDividerWidth = Math.max(0, dividerWidth || 0)
  const safeLeftWidth = Math.max(0, leftWidth || 0)
  const safeMinRightWidth = Math.max(0, minRightWidth || 0)
  const availableWidth = safeWidth - safeDividerWidth
  const resolvedLeftWidth = Math.min(safeLeftWidth, availableWidth - safeMinRightWidth)

  if (safeWidth < safeBreakpoint || resolvedLeftWidth <= 0 || resolvedLeftWidth >= availableWidth) {
    return {
      twoPane: false,
      leftWidth: safeWidth,
      rightWidth: safeWidth,
      dividerWidth: safeDividerWidth
    }
  }

  return {
    twoPane: true,
    leftWidth: resolvedLeftWidth,
    rightWidth: availableWidth - resolvedLeftWidth,
    dividerWidth: safeDividerWidth
  }
}
