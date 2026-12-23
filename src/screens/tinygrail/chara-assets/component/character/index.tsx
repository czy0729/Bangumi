/*
 * @Author: czy0729
 * @Date: 2026-12-22 09:23:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 12:58:00
 *
 * 人物名册条目
 */
import { observer } from 'mobx-react'
import { CharacterRow } from '@tinygrail/ui'

import type { Props } from './types'

function Character(props: Props) {
  const { withoutFeedback, ...row } = props
  return <CharacterRow {...row} type='chara' editing={withoutFeedback} />
}

export default observer(Character)
