/*
 * @Author: czy0729
 * @Date: 2022-04-19 17:07:43
 * @Last Modified by: czy0729
 * @Last Modified time: 2024-11-30 22:57:04
 *
 * 工具栏: 排序与筛选入口
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, ToolBar as ToolBarComp } from '@components'
import Filter from './filter'
import More from './more'
import Sort from './sort'
import Status from './status'
import { styles } from './styles'

function ToolBar() {
  return (
    <ToolBarComp>
      <View style={styles.action} />
      <Flex style={styles.filters} justify='center' wrap='wrap'>
        <Sort />
        <Filter />
        <Status />
      </Flex>
      <More />
    </ToolBarComp>
  )
}

export default observer(ToolBar)
