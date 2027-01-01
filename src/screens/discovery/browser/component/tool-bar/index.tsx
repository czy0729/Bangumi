/*
 * @Author: czy0729
 * @Date: 2019-06-08 04:35:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-10 10:20:00
 *
 * 索引工具栏: 类型 / 年月前后翻页
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, ToolBar as ToolBarComp } from '@components'
import { _, useStore } from '@stores'
import Back from './back'
import Filter from './filter'
import Month from './month'
import More from './more'
import Next from './next'
import Year from './year'
import { styles } from './styles'

import type { Ctx } from '../../types'

function ToolBar() {
  const { $ } = useStore<Ctx>()

  return (
    <ToolBarComp style={!$.isList && _.mb.sm}>
      <View style={styles.action} />
      <Flex style={styles.filters} justify='center' wrap='wrap'>
        <Filter />
        <Flex justify='center' wrap='wrap'>
          <Back />
          <Year />
          <Month />
          <Next />
        </Flex>
      </Flex>
      <More />
    </ToolBarComp>
  )
}

export default observer(ToolBar)
