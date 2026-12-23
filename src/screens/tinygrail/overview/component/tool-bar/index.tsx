/*
 * @Author: czy0729
 * @Date: 2024-03-02 04:49:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 */
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { GrailToolBar } from '@tinygrail/ui'
import { SORT_DS } from '../../ds'

import type { Ctx } from '../../types'

function ToolBar() {
  const { $ } = useStore<Ctx>()

  return (
    <GrailToolBar
      key={String($.state.page)}
      variant='accent'
      data={SORT_DS}
      level={$.state.level}
      levelMap={$.levelMap}
      sort={$.state.sort}
      direction={$.state.direction}
      onLevelSelect={$.onLevelSelect}
      onSortPress={$.onSortPress}
      onSortLongPress={$.onSortLongPress}
    />
  )
}

export default observer(ToolBar)
