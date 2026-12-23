/*
 * @Author: czy0729
 * @Date: 2024-03-02 04:58:08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { useInsets } from '@utils/hooks'
import { GrailTabs } from '@tinygrail/ui'
import { TABS } from '../../ds'
import ToolBar from '../tool-bar'
import { renderItem } from './utils'

function Tabs() {
  const { headerStyle } = useInsets()
  const elToolBar = useMemo(() => <ToolBar />, [])

  return (
    <GrailTabs
      style={headerStyle}
      lazy={false}
      variant='section'
      sectionMode='equal'
      routes={TABS}
      renderContentHeaderComponent={elToolBar}
      renderItem={renderItem}
    />
  )
}

export default observer(Tabs)
