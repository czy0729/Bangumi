/*
 * @Author: czy0729
 * @Date: 2026-12-23 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 12:58:00
 *
 * 委托条目参数
 */
import type { CharacterRowProps } from '@tinygrail/ui'
import type { TabsKeys } from '../../types'

export type Props = CharacterRowProps & {
  type: TabsKeys
}
