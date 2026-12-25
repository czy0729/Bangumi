/*
 * @Author: czy0729
 * @Date: 2024-12-27 06:33:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 09:23:21
 */
import type { EventType, Id, WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  id?: Id
  monoId: Id
  name: string
  icon: string
  size?: number

  /** 外层有独立收藏标记时不绘制头像描边 */
  hideFavoriteBorder?: boolean

  event?: EventType

  /** 覆盖默认条目跳转 */
  onPress?: () => void
}>
