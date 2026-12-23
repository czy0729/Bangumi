/*
 * @Author: czy0729
 * @Date: 2025-01-16 17:19:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 10:00:00
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { useInsets } from '@utils/hooks'
import { GrailTabs } from '@tinygrail/ui'
import { TABS } from '../../ds'
import ToolBar from '../tool-bar'
import { renderItem } from './utils'

import type { Ctx } from '../../types'

function Tabs() {
  const { $ } = useStore<Ctx>()
  const { headerStyle } = useInsets()

  const counts = {
    bid: $.list('bid').list.length,
    asks: $.list('asks').list.length,
    auction: $.list('auction').list.filter(item => item.state === 0).length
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
