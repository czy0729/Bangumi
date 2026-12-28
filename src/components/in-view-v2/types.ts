/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
import type { Props, UseInViewOptions } from '../in-view/types'

export type { Props }

export type Viewport = NonNullable<UseInViewOptions['state']>

export type DeferredProps = Props & {
  /** 当前页面的滚动状态 */
  viewport: Viewport
}

export type ActivationGroup = {
  /** 触发坐标 */
  y: number

  /** 同一坐标的待展示实例 */
  listeners: Set<() => void>
}
