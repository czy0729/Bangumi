/*
 * @Author: czy0729
 * @Date: 2025-06-25 22:11:30
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 */
import type { Id, WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  id: Id
  showMenu?: boolean
  /** 使用切面宝石标记交易状态 */
  gems?: boolean
}>
