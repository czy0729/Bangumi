/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 可展开次要信息区参数
 */
import type { ReactNode } from 'react'

export type Props = {
  /** 展开入口标题 */
  title: string

  /** 展开后的内容 */
  children: ReactNode
}
