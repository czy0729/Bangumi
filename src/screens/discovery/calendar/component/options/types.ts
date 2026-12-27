/*
 * @Author: czy0729
 * @Date: 2026-12-28 17:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 20:00:00
 *
 * 放送设置图示选项
 */
import type { LAYOUT_DS } from '../../ds'

export type Props = {
  /** 预览样式 */
  kind: 'week' | 'day' | (typeof LAYOUT_DS)[number]['key']

  /** 选项名称 */
  title: string

  /** 当前选中 */
  active: boolean

  /** 选择其他模式 */
  onSelect: (kind: Props['kind']) => void
}
