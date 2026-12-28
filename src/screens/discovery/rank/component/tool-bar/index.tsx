/*
 * @Author: czy0729
 * @Date: 2019-06-08 04:35:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 *
 * 排行榜筛选与设置工具栏
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, ToolBar as ToolBarComp } from '@components'
import Month from './month'
import More from './more'
import Sort from './sort'
import Type from './type'
import Year from './year'
import { styles } from './styles'

function ToolBar() {
  return (
    <ToolBarComp>
      <View style={styles.action} />
      <Flex style={styles.filters} justify='center' wrap='wrap'>
        <Type />
        <Sort />
        <Year />
        <Month />
      </Flex>
      <More />
    </ToolBarComp>
  )
}

export default observer(ToolBar)
