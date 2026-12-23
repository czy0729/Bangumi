/*
 * @Author: czy0729
 * @Date: 2026-12-24
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24
 *
 * 精炼天梯页签 (精炼排行 / 最新圣殿)
 */
import { observer } from 'mobx-react'
import { useInsets } from '@utils/hooks'
import { GrailTabs } from '@tinygrail/ui'
import { TABS } from '../ds'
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
