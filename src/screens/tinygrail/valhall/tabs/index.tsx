/*
 * @Author: czy0729
 * @Date: 2026-12-25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 14:10:00
 *
 * 英灵殿标签页 (英灵殿 / 幻想乡)
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { useInsets } from '@utils/hooks'
import { GrailTabs } from '@tinygrail/ui'
import { TABS } from '../ds'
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
