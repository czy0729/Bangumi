/*
 * @Author: czy0729
 * @Date: 2024-03-05 03:12:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { useInsets } from '@utils/hooks'
import { TINYGRAIL_ASSETS_LIMIT } from '@constants'
import { GrailTabs } from '@tinygrail/ui'
import { TABS } from '../../ds'
import ToolBar from '../tool-bar'
import { renderItem } from './utils'

import type { Ctx } from '../../types'

function Tabs() {
  const { $ } = useStore<Ctx>()
  const { headerStyle } = useInsets()

  const templeLength = $.originalTemple?.list?.length || 0
  const counts = {
    chara: $.myCharaAssets?.chara?.list?.length || 0,
    temple: templeLength === TINYGRAIL_ASSETS_LIMIT ? `${TINYGRAIL_ASSETS_LIMIT}+` : templeLength,
    ico: $.myCharaAssets?.ico?.list?.length || 0
  }

  const elToolBar = useMemo(() => <ToolBar />, [])

  return (
    <GrailTabs
      style={headerStyle}
      lazy={false}
      variant='section'
      sectionMode='equal'
      counts={counts}
      routes={TABS}
      renderContentHeaderComponent={elToolBar}
      renderItem={renderItem}
    />
  )
}

export default observer(Tabs)
