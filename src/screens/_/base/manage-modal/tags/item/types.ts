/*
 * @Author: czy0729
 * @Date: 2026-12-13 06:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 15:00:00
 *
 * 单个标签按钮属性
 */
import type { PropsWithChildren } from 'react'

export type MotionProps = PropsWithChildren<{
  /** 反馈结束 */
  onEnd: () => void
}>

export type Props = {
  /** 标签名 */
  name: string

  /** 使用次数 (我的标签没有) */
  count?: string

  /** 是否已选中 */
  isSelected: boolean

  /** 切换回调 */
  onToggle: (name: string) => void
}
