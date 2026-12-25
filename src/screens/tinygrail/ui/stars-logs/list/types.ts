/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:30:00
 *
 * 星之力日志列表参数
 */
import type { WithNavigation } from '@types'

export type Props = WithNavigation<{
  onToggle: () => void
  onHeaderRefresh: () => void
  onFooterRefresh: () => void
}>
