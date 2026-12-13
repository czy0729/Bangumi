/*
 * @Author: czy0729
 * @Date: 2025-02-04 07:13:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:49:00
 */
import { observer } from 'mobx-react'
import { IconTouchable } from '@_'
import { useStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { styles } from './styles'

import type { Ctx } from '../../types'
import type { Props } from './types'

function MesumeChat({ color }: Props) {
  const { $ } = useStore<Ctx>()

  const handlePress = useStableFn(() => $.doChat())

  return (
    <IconTouchable
      style={styles.mesume}
      size={18}
      color={color}
      name='md-chat-bubble-outline'
      onPress={handlePress}
    />
  )
}

export default observer(MesumeChat)
