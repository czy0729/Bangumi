/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 01:20:00
 *
 * 财富榜构成条参数
 */
import type { WithViewStyles } from '@types'

export type WealthBarPart = {
  /** 分项标识 */
  key?: string

  /** 分项数值 */
  value: number

  /** 分项颜色 */
  color: string
}

export type Props = WithViewStyles<{
  /** 构成分项 */
  parts: WealthBarPart[]

  /** 总数值，默认取分项之和 */
  total?: number

  /** 满宽基准，不传按自身满宽 */
  max?: number

  /** 按完整轨道比例分段，不设最小段宽 */
  proportional?: boolean

  /** 高度尺寸 */
  size?: 'sm' | 'lg'
}>
