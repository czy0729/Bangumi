/*
 * @Author: czy0729
 * @Date: 2024-03-08 05:32:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-01-14 08:09:44
 */
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import CharactersModal from '@tinygrail/_/characters-modal'

import type { Ctx } from '../../../types'
import type { Props } from './types'

function Modal({ title, visible, onClose }: Props) {
  const { $ } = useStore<Ctx>()

  const myTemple = $.myTemple
  const item = {
    assets: myTemple.assets || 0,
    cover: myTemple.cover || $.icon,
    icon: $.icon,
    id: $.id,
    level: $.level,
    name: $.name,
    rank: $.rank,
    rate: $.rate,
    refine: myTemple.refine || 0,
    sacrifices: myTemple.sacrifices || $.userLogs.sacrifices || 0,
    userStarForces: myTemple.userStarForces || 0
  }

  const passProps: {
    leftItem?: typeof item
    rightItem?: typeof item
  } = {}
  if (['混沌魔方', '虚空道标', '闪光结晶', '鲤鱼之眼'].includes(title)) {
    passProps.leftItem = item
  } else {
    passProps.rightItem = item
  }

  return (
    <CharactersModal
      title={title}
      visible={visible}
      onClose={onClose}
      onSubmit={$.doUse}
      {...passProps}
    />
  )
}

export default observer(Modal)
