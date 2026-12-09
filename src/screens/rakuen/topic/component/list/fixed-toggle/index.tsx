/*
 * @Author: czy0729
 * @Date: 2026-12-09 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:00:00
 *
 * 收起楼层按钮: 只读页面 store 的可见楼层, 不影响列表
 */
import { observer } from 'mobx-react'
import { FixedBtn } from '@_'
import { useStore } from '@stores'
import { feedback } from '@utils'

import type { Ctx } from '../../../types'
import type { Props } from './types'

function FixedToggle({ onScrollTo }: Props) {
  const { $ } = useStore<Ctx>()

  const { expands, viewableFloorId, viewableFloorIndex } = $.state
  if (!viewableFloorId || !expands.includes(viewableFloorId)) return null

  /** 折叠逻辑 */
  const handlePress = () => {
    $.toggleExpand(viewableFloorId)

    requestAnimationFrame(() => {
      onScrollTo(viewableFloorIndex, false, false, 88)
      feedback(true)
    })
  }

  return <FixedBtn onPress={handlePress}>收起楼层</FixedBtn>
}

export default observer(FixedToggle)
