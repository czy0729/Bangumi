/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import type { PropsWithChildren, ReactNode } from 'react'
import type { LogoHeaderProps } from '@_/base/logo-header'
import type { IconfontNames } from '@types'

export type Props = Pick<LogoHeaderProps, 'left' | 'right'> & {
  /** 中区内容 */
  children: (width: number) => ReactNode
}

export type ButtonProps = PropsWithChildren<{
  /** 读屏名称 */
  label: string
  /** 字形 */
  name?: IconfontNames
  /** 图标大小 */
  size?: number
  /** 未读标记 */
  unread?: boolean
  /** 点击动作 */
  onPress: () => void
}>

export type LogoProps = Pick<ButtonProps, 'onPress'> & {
  /** 中区宽度 */
  width: number
  /** 服务状态 */
  status: ReactNode
  /** 长按动作 */
  onLongPress: () => void
  /** 服务状态入口 */
  onStatusPress: () => void
}
