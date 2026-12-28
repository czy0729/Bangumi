/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
import type { ListProps } from '../list-view/list/types'
import type { Props } from '../list-view/types'

export type { Props }

export type RefreshOptions<T> = Pick<
  Props<T>,
  'data' | 'itemHeightKey' | 'onHeaderRefresh' | 'onFooterRefresh'
>

export type RequestKind = 'header' | 'footer'

export type LayoutOptions<T> = Pick<NativeListProps<T>, 'generation'> &
  Partial<
    Pick<
      NativeListProps<T>,
      | 'data'
      | 'sections'
      | 'numColumns'
      | 'horizontal'
      | 'inverted'
      | 'contentContainerStyle'
      | 'ListHeaderComponent'
      | 'estimatedItemHeight'
      | 'itemHeightKey'
      | 'onLayout'
      | 'getItemLayout'
      | 'CellRendererComponent'
    >
  >

export type ScrollOptions = Partial<
  Pick<
    Props,
    | 'horizontal'
    | 'onScroll'
    | 'onScrollBeginDrag'
    | 'onScrollEndDrag'
    | 'onMomentumScrollBegin'
    | 'onMomentumScrollEnd'
  >
>

export type NativeListProps<T> = ListProps<T> & {
  /** 头部刷新替换数据的批次 */
  generation: number
}
