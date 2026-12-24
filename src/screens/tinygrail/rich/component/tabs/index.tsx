/*
 * @Author: czy0729
 * @Date: 2024-03-11 17:06:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 01:20:00
 *
 * 番市首富分区页签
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
