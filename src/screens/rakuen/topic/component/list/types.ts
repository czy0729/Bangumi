/*
 * @Author: czy0729
 * @Date: 2025-10-15 16:13:23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-24 10:00:00
 *
 * 帖子列表 Props 与共用回调类型
 */
import type { SharedValue } from 'react-native-reanimated'
import type { ListViewProps } from '@components'
import type { CommentsItemWithSub } from '@stores/rakuen/types'
import type { Props as BottomProps } from '../bottom/types'
import type {
  HandleScrollTo,
  HandleScrollToIndexFailed,
  HandleScrollViewRef,
  HandleShowFixedTextarea
} from '../../types'

export type Props = Pick<BottomProps, 'fixedTextareaRef'> & {
  editingHeight: number

  /** 列表引用 */
  forwardRef: HandleScrollViewRef

  /** 跳转到指定楼层 */
  onScrollTo: HandleScrollTo

  /** 显示底部输入框 */
  onShowFixedTextarea: HandleShowFixedTextarea

  /** 滚动失败后的兜底 */
  onScrollToIndexFailed: HandleScrollToIndexFailed

  /** 列表滚动偏移 */
  scrollOffset?: SharedValue<number>
}

export type { HandleRenderItem } from '../../../types'

export type HandleViewableItemsChanged =
  ListViewProps<CommentsItemWithSub>['onViewableItemsChanged']
