/*
 * @Author: czy0729
 * @Date: 2022-06-17 20:50:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 */
import type { TimelineItem } from '@stores/timeline/types'
import type { EventType, UserId, WithNavigation, WithViewStyles } from '@types'

/**
 * ItemTimeline 组件 props
 *  - epoch 不参与 props: 每次解析都会漂移, 展示文本由调用方派生后以 displayTime 传入
 */
export type Props = WithNavigation<
  WithViewStyles<
    Omit<TimelineItem, 'epoch'> & {
      /** 展示用时间文本, 由 epoch 与原文时间派生 */
      displayTime: string

      /** 是否完整显示（含右侧头像） */
      full?: boolean

      /** 列表索引 */
      index?: number

      /** 埋点对象 */
      event?: EventType

      /** 删除回调 */
      onDelete?: (clearHref?: string) => void

      /** 隐藏 TA 回调 */
      onHidden?: (title?: string, userId?: UserId) => void
    }
  >
>
