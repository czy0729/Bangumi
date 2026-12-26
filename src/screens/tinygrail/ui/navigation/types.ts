/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 02:50:00
 *
 * 全屏功能切换导航参数
 */
import type { PropsWithChildren } from 'react'

export type NavigationProps<T extends string> = PropsWithChildren<{
  /** 功能列表 */
  sections: readonly T[]

  /** 当前功能 */
  current: T

  /** 是否禁用切换 */
  disabled?: boolean

  /** 最大宽度 */
  maxWidth?: number

  /** 首项显示文字 */
  firstTitle?: string

  /** 切换功能 */
  onSelect: (section: T) => void

  /** 返回 */
  onBack: () => void

  /** 关闭形态：左侧图标换成叉号 */
  close?: boolean
}>
