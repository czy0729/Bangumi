/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * 列表行骨架类型
 */
import type { ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import type { ColorValue, EventType, Id } from '@types'

export type RowAvatarProps = {
  id: Id
  monoId?: Id
  icon?: string
  name?: string
  type?: string
  event?: EventType
  editing?: boolean
  selected?: boolean

  /** 自定义头像点击行为，不传则使用默认条目跳转 */
  onAvatarPress?: () => void
}

export type RowProps = RowAvatarProps & {
  onPress?: () => void
  /** meta 区点击行为，不传则复用 onPress */
  onMetaPress?: () => void
  /** 不渲染头像槽位 */
  hideAvatar?: boolean
  title?: ReactNode
  right?: ReactNode
  menu?: ReactNode
  meta?: ReactNode
  status?: ReactNode
  details?: string[]
  /** 本人已注资身份微光底 */
  hero?: boolean
  heroColor?: ColorValue
  style?: StyleProp<ViewStyle>
}
