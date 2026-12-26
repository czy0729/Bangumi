/*
 * @Author: czy0729
 * @Date: 2025-05-03 16:16:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 22:40:00
 */
import type { ReactNode } from 'react'
import type { Props as LeftListProps } from '../left-list/types'
import type { Props as RightListProps } from '../right-list/types'

export type Props = {
  /** 左侧消耗角色列表参数 */
  leftProps: LeftListProps

  /** 右侧目标角色列表参数 */
  rightProps: RightListProps

  /** 是否展示右侧目标列 */
  hasRight: boolean

  /** 顶部输入区 */
  header?: ReactNode
}
