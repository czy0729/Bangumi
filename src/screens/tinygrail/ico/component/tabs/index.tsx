/*
 * @Author: czy0729
 * @Date: 2024-03-11 08:37:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 15:30:00
 */
import { observer } from 'mobx-react'
import { useInsets } from '@utils/hooks'
import { GrailTabs } from '@tinygrail/ui'
import { TABS } from '../../ds'
import { renderItem } from './utils'

function Tabs() {
  const { headerStyle } = useInsets()

  return (
    <GrailTabs
      style={headerStyle}
      lazy={false}
      variant='section'
      sectionMode='equal'
      routes={TABS}
      renderItem={renderItem}
    />
  )
}

export default observer(Tabs)
