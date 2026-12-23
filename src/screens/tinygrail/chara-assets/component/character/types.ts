/*
 * @Author: czy0729
 * @Date: 2026-12-22 09:23:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 12:58:00
 *
 * 人物名册条目参数
 */
import type { CharacterRowProps } from '@tinygrail/ui'

export type Props = Omit<CharacterRowProps, 'type' | 'editing'> & {
  type?: string
  withoutFeedback?: boolean
}
