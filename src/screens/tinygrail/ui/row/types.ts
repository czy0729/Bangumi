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
}

export type RowProps = RowAvatarProps & {
  onPress?: () => void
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
