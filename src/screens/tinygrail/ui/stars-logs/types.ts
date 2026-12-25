/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:30:00
 *
 * 星之力日志抽屉参数
 */
import type { WithNavigation } from '@types'

export type Props = WithNavigation<{
  show: boolean
  onToggle: () => void
}>
