/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 */
import type { PropsWithChildren, ReactNode } from 'react'
import type { LayoutChangeEvent } from 'react-native'
import type { ViewStyle, WithViewStyles } from '@types'

/** 容器宽度档位，与设备类型无关 */
export type LayoutBreakpoint = 'compact' | 'medium' | 'expanded'

/** 当前布局容器的可用尺寸 */
export type LayoutMetrics = {
  /** 容器宽度 */
  width: number

  /** 容器高度 */
  height: number

  /** 基于容器宽度计算出的档位 */
  breakpoint: LayoutBreakpoint

  /** 是否已完成首次宽度测量 */
  measured: boolean
}

/** Layout 容器属性 */
export type LayoutProps = PropsWithChildren<
  WithViewStyles<{
    /** 布局尺寸变化回调 */
    onLayout?: (event: LayoutChangeEvent) => void
  }>
>

/** 内容宽度策略 */
export type ContainerVariant = 'default' | 'reading' | 'list' | 'grid' | 'full'

/** 容器尺寸计算入参 */
export type ContainerMetricsInput = {
  /** 容器实际可用宽度 */
  width: number

  /** 内容宽度策略 */
  variant?: ContainerVariant

  /** 是否应用水平留白 */
  padded?: boolean

  /** 覆盖策略最大内容宽度 */
  maxWidth?: number

  /** 覆盖水平留白 */
  gutter?: number
}

/** 容器尺寸计算结果 */
export type ContainerMetrics = {
  /** 当前宽度档位 */
  breakpoint: LayoutBreakpoint

  /** 实际水平留白 */
  gutter: number

  /** 实际最大内容宽度 */
  maxWidth: number

  /** 内容区域宽度 */
  contentWidth: number
}

/** Container 属性 */
export type ContainerProps = PropsWithChildren<
  WithViewStyles<{
    /** 内容宽度策略 */
    variant?: ContainerVariant

    /** 是否应用水平留白，默认 true */
    padded?: boolean

    /** 覆盖策略最大内容宽度，Infinity 表示不限 */
    maxWidth?: number

    /** 覆盖水平留白 */
    gutter?: number

    /** 内容区域样式 */
    contentStyle?: ViewStyle

    /** 容器尺寸变化回调 */
    onLayout?: (event: LayoutChangeEvent) => void
  }>
>

/** 网格尺寸计算入参 */
export type GridMetricsInput = {
  /** 容器宽度 */
  width: number

  /** 单个单元格的最小宽度 */
  minItemWidth?: number

  /** 单元格间距 */
  gap?: number

  /** 最大列数 */
  maxColumns?: number
}

/** 网格尺寸计算结果 */
export type GridMetrics = {
  /** 列数 */
  columns: number

  /** 单元格宽度 */
  itemWidth: number

  /** 单元格间距 */
  gap: number
}

/** 网格单元格渲染参数 */
export type GridRenderInfo<T> = {
  /** 当前条目 */
  item: T

  /** 条目索引 */
  index: number

  /** 单元格宽度 */
  itemWidth: number

  /** 当前列数 */
  columns: number
}

/** Grid 属性 */
export type GridProps<T> = WithViewStyles<{
  /** 数据列表 */
  data: readonly T[]

  /** 单元格渲染函数 */
  renderItem: (info: GridRenderInfo<T>) => ReactNode

  /** 条目 key 生成函数 */
  keyExtractor?: (item: T, index: number) => string

  /** 单个单元格的最小宽度 */
  minItemWidth?: number

  /** 单元格间距 */
  gap?: number

  /** 最大列数 */
  maxColumns?: number
}>

/** 双栏尺寸计算入参 */
export type SplitMetricsInput = {
  /** 容器宽度 */
  width: number

  /** 切换为双栏的最小宽度 */
  breakpoint?: number

  /** 左侧目标宽度 */
  leftWidth?: number

  /** 右侧最小宽度 */
  minRightWidth?: number

  /** 分隔线宽度 */
  dividerWidth?: number
}

/** 双栏尺寸计算结果 */
export type SplitMetrics = {
  /** 是否启用双栏 */
  twoPane: boolean

  /** 左侧宽度 */
  leftWidth: number

  /** 右侧宽度 */
  rightWidth: number

  /** 分隔线宽度 */
  dividerWidth: number
}

/** SplitView 属性 */
export type SplitViewProps = WithViewStyles<{
  /** 左侧内容 */
  left: ReactNode

  /** 右侧内容 */
  right?: ReactNode

  /** 窄窗口下是否展示右侧内容，默认 false */
  showRight?: boolean

  /** 切换为双栏的最小宽度 */
  breakpoint?: number

  /** 左侧目标宽度 */
  leftWidth?: number

  /** 右侧最小宽度 */
  minRightWidth?: number
}>
