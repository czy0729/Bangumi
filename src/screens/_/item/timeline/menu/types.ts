/*
 * @Author: czy0729
 * @Date: 2026-12-14 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:00:00
 */
import type { Props as ItemTimelineProps } from '../types'

export type Props = Pick<ItemTimelineProps, 'style' | 'clearHref'> & {
  /** 外层容器样式 */
  wrapperStyle?: ItemTimelineProps['style']

  /** 删除回调 */
  onClear: () => void

  /** 隐藏菜单选中回调 */
  onSelect: (title: string) => void
}
