/*
 * @Author: czy0729
 * @Date: 2024-03-10 17:14:43
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 21:30:00
 *
 * 资金日志分类页签
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { useInsets } from '@utils/hooks'
import { GrailTabs } from '@tinygrail/ui'
import ItemsFilter from '../items-filter'
import { TABS } from '../../ds'
import { renderItem } from './utils'

import type { Ctx } from '../../types'

function Tabs() {
  const { $ } = useStore<Ctx>()
  const { headerStyle } = useInsets()
  const isItems = TABS[$.state.page]?.title === '道具'
  const elContentHeader = useMemo(() => (isItems ? <ItemsFilter /> : undefined), [isItems])

  return (
    <GrailTabs
      style={headerStyle}
      variant='section'
      sectionMode='scroll'
      routes={TABS}
      renderContentHeaderComponent={elContentHeader}
      renderItem={renderItem}
    />
  )
}

export default observer(Tabs)
