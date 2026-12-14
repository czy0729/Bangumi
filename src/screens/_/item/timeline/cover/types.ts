/*
 * @Author: czy0729
 * @Date: 2026-12-14 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:00:00
 */
import type { SubjectTypeCn } from '@types'
import type { Props as ItemTimelineProps } from '../types'

export type Props = Pick<ItemTimelineProps, 'style'> & {
  /** 封面地址 */
  src: string

  /** 宽度 */
  size: number

  /** 高度 */
  height: number

  /** 条目类型 */
  type: SubjectTypeCn

  /** 是否走 CDN 尺寸处理 */
  cdn: boolean

  /** 点击回调 */
  onPress: () => void
}
