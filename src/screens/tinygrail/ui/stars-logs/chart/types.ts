/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:30:00
 *
 * 星之力日志图表类型
 */
import type { Id } from '@types'

export type ChartDatum = {
  key: string
  type: number
  monoId: Id
  name: string
  icon: string
  amount: number
}

export type Props = {
  onPress: (index: number) => void
}
