/*
 * @Author: czy0729
 * @Date: 2026-12-26 05:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 06:10:00
 *
 * 凹槽分段切换组件参数
 */
import type { WithViewStyles } from '@types'

/** 分段切换尺寸档: default 用于表单/卡片内, mini 用于工具栏 */
export type SegmentSize = 'default' | 'mini'

export type Props = WithViewStyles<{
  /** 互斥选项文案 */
  options: readonly string[]

  /** 当前选中值 */
  value: string

  /** 选中文字颜色，默认暖金 */
  activeColor?: string

  /** 尺寸档, 默认 default */
  size?: SegmentSize

  /** 选中值变更回调 (仅在切换选项时触发) */
  onChange: (value: string) => void
}>
