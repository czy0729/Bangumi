/*
 * @Author: czy0729
 * @Date: 2025-09-22 18:25:59
 * @Last Modified by:   czy0729
 * @Last Modified time: 2025-09-22 18:25:59
 */
import type { HandleBlockRef, HandleScrollIntoViewIfNeeded } from '../../types'

export type Props = {
  onBlockRef: HandleBlockRef
  onScrollIntoViewIfNeeded: HandleScrollIntoViewIfNeeded

  /** 最终批次完成布局后上报头部高度 */
  onReady?: (height: number) => void

  /** 挂载完成后头部高度变化 */
  onHeightChange?: (height: number) => void
}
