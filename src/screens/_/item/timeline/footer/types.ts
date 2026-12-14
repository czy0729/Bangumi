/*
 * @Author: czy0729
 * @Date: 2026-12-14 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:00:00
 */
import type { Props as ItemTimelineProps } from '../types'

export type Props = Pick<ItemTimelineProps, 'style' | 'displayTime' | 'star'> & {
  /** 回复数, 有值时渲染回复入口 */
  replyCount?: ItemTimelineProps['reply']['count']

  /** 回复入口点击回调 */
  onPress: () => void
}
