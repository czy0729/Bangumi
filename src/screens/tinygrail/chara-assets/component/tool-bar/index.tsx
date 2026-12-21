/*
 * @Author: czy0729
 * @Date: 2024-03-05 02:59:05
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 */
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { GrailToolBar } from '@tinygrail/ui'
import { SORT_CHARA_DS, SORT_DS, SORT_TEMPLE_DS } from '../../ds'
import BatchBtn from '../batch-btn'

import type { Ctx } from '../../types'

function ToolBar() {
  const { $ } = useStore<Ctx>()

  const { page, direction } = $.state
  if (page > 2) return null

  const isTemple = page === 2
  const isChara = page === 1

  const levelKey = isTemple ? 'templeLevel' : 'level'
  const levelMapKey = isTemple ? 'templeLevelMap' : 'levelMap'
  const sortKey = isTemple ? 'templeSort' : 'sort'

  const passProps = {
    data: isTemple ? SORT_TEMPLE_DS : isChara ? SORT_CHARA_DS : SORT_DS,
    level: $.state[levelKey],
    levelMap: $[levelMapKey],
    sort: $.state[sortKey],
    direction,
    renderLeft: <BatchBtn />,
    onLevelSelect: (value: string) => $.onLevelSelect(value, levelKey),
    onSortPress: (value: string) => $.onSortPress(value, sortKey),
    onSortLongPress: () => $.onSortLongPress(sortKey)
  } as const

  return <GrailToolBar key={String(page)} variant='accent' {...passProps} />
}

export default observer(ToolBar)
