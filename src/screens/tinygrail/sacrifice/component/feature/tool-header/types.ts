/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 经营板块标题参数
 */
import type { ToolTitle } from '../types'

export type Props = {
  /** 板块名称 */
  title: ToolTitle

  /** 右侧摘要 */
  summary: string

  /** 是否展开 */
  expanded: boolean

  /** 点击折叠或展开，回传板块名 */
  onPress: (title: ToolTitle) => void
}
