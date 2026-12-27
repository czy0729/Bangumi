/*
 * @Author: czy0729
 * @Date: 2026-03-21 15:29:45
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 14:00:00
 *
 * 右上角定位当前放送按钮
 */
import { observer } from 'mobx-react'
import { IconTouchable } from '@_'
import { _, useStore } from '@stores'
import { useStableFn } from '@utils/hooks'

import type { Ctx } from '../../types'
import type { Props } from '../types'

function IconNavigate({ onScrollToOffset }: Props) {
  const { $ } = useStore<Ctx>()

  const handlePress = useStableFn(() => {
    $.onNavigate(onScrollToOffset)
  })

  const { _loaded, layout, expand } = $.state
  if (!_loaded || layout !== 'list' || expand) return null

  return (
    <IconTouchable
      style={_.mr.xs}
      name='md-radio-button-on'
      size={16}
      color={_.colorTitle}
      onPress={handlePress}
    />
  )
}

export default observer(IconNavigate)
