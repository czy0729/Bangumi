/*
 * @Author: czy0729
 * @Date: 2019-06-08 04:35:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 10:00:00
 *
 * 工具栏: 排序与筛选入口
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { ToolBar as ToolBarComp } from '@components'
import { useStore } from '@stores'
import { TEXT_MUSIC } from '../../ds'
import Area from './area'
import Classification from './classification'
import Expand from './expand'
import Filter from './filter'
import FilterSub from './filter-sub'
import Month from './month'
import More from './more'
import Sort from './sort'
import Source from './source'
import Tag from './tag'
import Target from './target'
import Theme from './theme'
import Type from './type'
import Year from './year'
import { COMPONENT } from './ds'

import type { Ctx } from '../../types'

function ToolBar() {
  const { $ } = useStore<Ctx>(COMPONENT)

  const showExpand = $.typeCn !== TEXT_MUSIC

  return (
    <View>
      <ToolBarComp>
        <Type />
        <Sort />
        <Year />
        <Month />
        {showExpand && <Expand />}
        <More />
      </ToolBarComp>
      {showExpand && $.state.expand && (
        <ToolBarComp>
          <Filter />
          <FilterSub />
          <Source />
          <Tag />
          <Theme />
          <Area />
          <Target />
          <Classification />
        </ToolBarComp>
      )}
    </View>
  )
}

export default observer(ToolBar)
