/*
 * @Author: czy0729
 * @Date: 2025-10-23 21:39:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 *
 * 收藏列表与平台滚动参数
 */
import type { ComponentType } from 'react'
import type { ListViewProps, ListViewScrollMethods } from '@components'
import type { ReactNode } from '@types'
import type { Ctx } from '../../types'

export type Props = {
  /** 收藏分类索引 */
  page: number

  /** 平台滚动容器 */
  adapter: ComponentType<ListProps>

  /** 加载占位 */
  loading?: ReactNode
}

export type ListProps = Pick<Props, 'page'> & {
  /** 列表数据 */
  data: ReturnType<Ctx['$']['userCollections']>

  /** 网格列数，列表模式为空 */
  numColumns: Ctx['$']['numColumns']

  /** 分页模式 */
  userPagination: boolean

  /** 收集滚动方法 */
  forwardRef: Ctx['$']['forwardRef']

  /** 下拉刷新 */
  onHeaderRefresh: ListViewProps['onHeaderRefresh']

  /** 加载更多 */
  onFooterRefresh: ListViewProps['onFooterRefresh']
}

export type ContentProps = ListProps &
  Pick<
    ListViewProps,
    | 'nestedScrollEnabled'
    | 'contentContainerStyle'
    | 'contentInsetAdjustmentBehavior'
    | 'contentOffset'
    | 'progressViewOffset'
    | 'scrollsToTop'
    | 'onLayout'
    | 'onContentSizeChange'
    | 'onScroll'
    | 'onScrollBeginDrag'
  > & {
    /** 工具栏前的头部区域 */
    header?: ReactNode

    /** 连接平台滚动容器 */
    onConnect?: (ref: ListViewScrollMethods | null) => void
  }
