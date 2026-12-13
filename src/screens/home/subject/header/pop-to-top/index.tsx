/*
 * @Author: czy0729
 * @Date: 2024-05-18 03:52:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:49:05
 */
import { observer } from 'mobx-react'
import { IconTouchable } from '@_'
import { _, useStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { WEB } from '@constants'

import type { Ctx } from '../../types'

function PopToTop() {
  const { $, navigation } = useStore<Ctx>()

  const handlePress = useStableFn(() => navigation.popToTop())

  if (!WEB) {
    try {
      if (navigation.getState().index < 4 || $.state.fixed) return null
    } catch (error) {
      return null
    }
  }

  return <IconTouchable name='icon-home' size={19} color={_.__colorPlain__} onPress={handlePress} />
}

export default observer(PopToTop)
