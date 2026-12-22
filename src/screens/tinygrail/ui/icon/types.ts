/*
 * @Author: czy0729
 * @Date: 2024-12-27 06:33:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 09:23:21
 */
import type { EventType, Id, MonoId, WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  id?: MonoId
  monoId: Id
  name: string
  icon: string
  size?: number

  /** 外层有独立收藏标记时不绘制头像描边 */
  hideFavoriteBorder?: boolean

  radius?: number
  event?: EventType
}>
