/*
 * @Author: czy0729
 * @Date: 2026-07-24 22:41:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 13:52:07
 */
import type { Props as ParentProps } from '../types'

export type Props = Pick<ParentProps, 'onSubmit'> & {
  /** 道具名称 */
  title?: string
  leftSelected?: ParentProps['leftItem']
  rightSelected?: ParentProps['rightItem']
  amount?: number
  loading?: boolean
  canSubmit?: boolean
  isChaos?: boolean
  isFishEye?: boolean
  isGuidePost?: boolean
  isStarBreak?: boolean
  isStarDust?: boolean
  isDownSacrifices?: boolean
  maxAmount?: number
  ratioText?: string
  ratioWarning?: boolean
  hasRight?: boolean
  onCancelLeft?: () => void
  onCancelRight?: () => void
  onFilterLeft?: (value: string) => void
  onFilterRight?: (value: string) => void
  onChangeAmount?: (value: number) => void
}
