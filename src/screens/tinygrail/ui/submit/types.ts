/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 提交按钮参数
 */
import type { ButtonProps } from '@components'

export type SubmitProps = Pick<ButtonProps, 'style'> & {
  /** 操作标题 */
  title: string

  /** 买入或卖出方向，其他操作留空 */
  direction?: 'bid' | 'ask'

  /** 是否显示契约印章图标 */
  showIcon?: boolean

  /** 外观: gold 契约印章 (默认) / green 实心绿色 / violet 精炼水晶紫 */
  tone?: 'gold' | 'green' | 'violet'

  /** 加载状态 */
  loading?: boolean

  /** 触发提交 */
  onPress: () => void
}
