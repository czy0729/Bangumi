/*
 * @Author: czy0729
 * @Date: 2026-12-23 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 10:00:00
 *
 * 小圣杯角色头像参数
 */
import type { WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  /** 角色头像路径 */
  icon?: string

  /** 角色名 */
  name?: string

  /** 头像边长 */
  size?: number

  /** 内图按头像框实际尺寸显示 */
  fixedSize?: boolean

  /** 是否已收藏（金色描边） */
  favorite?: boolean

  /** 点击回调 */
  onPress?: () => void

  /** 长按回调 */
  onLongPress?: () => void

  /** 无障碍标签 */
  accessibilityLabel?: string
}>
