/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 宝石滑条参数
 */
import type { PropsWithChildren } from 'react'

export type SliderValueProps = PropsWithChildren<Pick<Props, 'min' | 'max'>>

export type Props = {
  /** 无障碍标签 */
  label: string

  /** 当前数量 */
  value: number

  /** 最小值 */
  min?: number

  /** 最大值 */
  max: number

  /** 步长 */
  step?: number

  /** 强调色 */
  color: string

  /** 数量变化 */
  onChange: (value: number) => void
}
