/*
 * @Author: czy0729
 * @Date: 2024-08-01 23:56:39
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-08 00:00:00
 */
import type { JSX } from 'react'
import type { ViewProps } from 'react-native'
import type { DeepPartial, Override } from '@types'
import type { computeInViewY } from './utils'

/** InView 对外 Props, 由 ViewProps 派生 */
export type Props = Override<
  ViewProps,
  {
    /** 列表项索引, 小于 8 的项直接渲染不做懒加载 */
    index?: number

    /** 预测的 y 轴坐标, 不传则等待 onLayout 测量自身位置 */
    y?: number

    /**
     * children 常驻挂载, shown 只写入可见性 context 供图片延迟加载
     * 用于大 header 区块: 布局骨架与尺寸稳定, 滚动期无节点挂载成本
     */
    keepMounted?: boolean

    /** 是否显示开发调试信息 */
    log?: boolean

    /** 用 Flex 代替 View 渲染 */
    flex?: boolean
  }
>

/** useInView 参数 */
export type UseInViewOptions = Pick<Props, 'y' | 'onLayout' | 'log'> & {
  /** 页面 state, 提供 visibleBottom 订阅 */
  state?: { visibleBottom?: number | false }

  /** fast path 下跳过判定与订阅 */
  enabled?: boolean
}

/** fast path 判定参数 */
export type InViewFastPathOptions = {
  /** 是否 Web 环境 */
  web: boolean

  /** store 是否存在 state */
  hasState: boolean

  /** state 是否带 visibleBottom 字段 */
  hasVisibleBottom: boolean

  /** 是否常驻挂载 */
  keepMounted: boolean

  /** 列表索引 */
  index?: number
}

/** InView 子树渲染模式 */
export type InViewContentMode = 'fast' | 'context' | 'children' | 'hidden'

/** InView 组件类型, 附带静态方法 y 用于计算懒渲染触发坐标 */
export type InViewComponentType = {
  (props: Props): JSX.Element

  /** 根据索引与高度计算懒渲染触发 y 坐标 */
  y: typeof computeInViewY
}

/** 页面 store 上下文, 用于读取 visibleBottom 控制懒渲染 */
export type Ctx = DeepPartial<{
  $: {
    state: {
      /** 页面可视底部 y 轴, 控制 InView 懒渲染 */
      visibleBottom: number
    }
  }
}>
