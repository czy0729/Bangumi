/*
 * @Author: czy0729
 * @Date: 2026-12-23 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 12:58:00
 *
 * 委托条目
 */
import { observer } from 'mobx-react'
import { CharacterRow } from '@tinygrail/ui'

import type { Props } from './types'

function Item(props: Props) {
  return <CharacterRow {...props} />
}

export default observer(Item)
