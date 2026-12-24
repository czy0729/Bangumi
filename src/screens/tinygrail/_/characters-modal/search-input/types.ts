/*
 * @Author: czy0729
 * @Date: 2025-05-03 16:27:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-24 22:55:50
 */
import type { InputProps } from '@components'

export type Props = Omit<InputProps, 'onBlur'> & {
  onBlur?: () => void
  onSubmitEditing?: () => void
}
