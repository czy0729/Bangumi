/*
 * @Author: czy0729
 * @Date: 2025-10-14 21:20:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-10-14 21:46:43
 */
import type { FixedTextareaProps } from '@components'
import type { HandleDirect, HandleFixedTextareaRef } from '../../types'

export type Props = Pick<FixedTextareaProps, 'onEditingHeightChange'> & {
  fixedTextareaRef: HandleFixedTextareaRef
  onDirect: HandleDirect
}
