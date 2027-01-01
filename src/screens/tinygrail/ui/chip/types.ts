/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 小圣杯统一操作标签参数
 */
import type { ReactNode } from 'react'
import type { ViewProps } from 'react-native'
import type { IconfontNames, WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  /** 标题 */
  title: string

  /** 是否激活 */
  active?: boolean

  /** 筛选、次级操作与危险确认 */
  tone?: 'default' | 'filter' | 'secondary' | 'danger'

  /** 左侧图标 */
  icon?: IconfontNames

  /** 右侧图标 */
  suffixIcon?: IconfontNames

  /** 右侧图标尺寸 */
  suffixIconSize?: number

  /** 右侧图标与文案的间距, 不传沿用标签默认间距 */
  suffixIconGap?: number

  /** 右侧自定义内容 */
  suffix?: ReactNode

  /** 数量次级文字 */
  count?: string | number

  /** 是否禁用 */
  disabled?: boolean

  /** 无障碍角色 */
  accessibilityRole?: ViewProps['accessibilityRole']

  /** 无障碍标签 */
  accessibilityLabel?: string

  /** 无障碍状态 */
  accessibilityState?: ViewProps['accessibilityState']

  /** 点击回调 */
  onPress?: () => void

  /** 长按回调 */
  onLongPress?: () => void
}>
