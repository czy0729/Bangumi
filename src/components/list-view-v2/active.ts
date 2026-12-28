/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
import LegacyListView from '../list-view'
import { LIST_VIEW_V2 } from './enabled'
import NextListView from './index'

export {
  FooterEmptyData,
  FooterFailure,
  FooterNoMoreData,
  FooterRefreshing
} from '../list-view/footer'
export type {
  ListViewInstance,
  ListViewScrollMethods,
  Props as ListViewProps,
  ScrollToEnd,
  ScrollToIndex,
  ScrollToItem,
  ScrollToLocation,
  ScrollToOffset
} from '../list-view/types'

export const ListView: typeof LegacyListView = LIST_VIEW_V2 ? NextListView : LegacyListView

export default ListView
