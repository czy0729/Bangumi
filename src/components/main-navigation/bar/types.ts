/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import type { BottomTab, Props as TabProps } from '@src/navigations/tab-bar/types'
import type { barGeometry, labelLayout } from '../utils'

export type Props = Pick<TabProps, 'state' | 'navigation'> & {
  /** 路由图标与标签 */
  config: Record<string, BottomTab>
}

export type Layout = ReturnType<typeof barGeometry> & ReturnType<typeof labelLayout>

export type ItemProps = Pick<Props, 'navigation'> & {
  /** 当前路由 */
  route: Props['state']['routes'][number]
  /** 图标与标签 */
  tab: BottomTab
  /** 路由位置 */
  index: number
  /** 可见路由数 */
  count: number
  /** 选中状态 */
  selected: boolean
  /** 宿主焦点 */
  active: boolean
  /** 允许切换动画 */
  animate: boolean
  /** 底栏尺寸 */
  layout: Layout
  /** 格子实测中心 */
  measure: (index: number, center: number) => void
  /** 聚焦时滚入视口 */
  reveal: (index: number) => void
}
