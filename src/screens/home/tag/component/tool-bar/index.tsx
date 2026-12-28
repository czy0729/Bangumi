/*
 * @Author: czy0729
 * @Date: 2019-06-08 04:35:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-28 09:00:00
 *
 * 筛选工具条: 排序 / 年 / 月 / 标签设置
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, ToolBar as ToolBarComp } from '@components'
import { _, useStore } from '@stores'
import Month from './month'
import More from './more'
import Sort from './sort'
import Year from './year'
import { styles } from './styles'

import type { Ctx } from '../../types'

function ToolBar() {
  const { $ } = useStore<Ctx>()

  return (
    <ToolBarComp style={!$.state.list && _.mb.sm}>
      <View style={styles.action} />
      <Flex style={styles.filters} justify='center' wrap='wrap'>
        <Sort />
        <Year />
        <Month />
      </Flex>
      <More />
    </ToolBarComp>
  )
}

export default observer(ToolBar)
