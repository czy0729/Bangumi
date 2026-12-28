/*
 * @Author: czy0729
 * @Date: 2024-07-30 11:48:40
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 23:00:00
 *
 * 目录搜索、列表类型与整合筛选
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, ToolBar as ToolBarComp } from '@components'
import { useStore } from '@stores'
import { TYPE_DS } from '../../ds'
import FilterType from './filter-type'
import FilterYear from './filter-year'
import More from './more'
import Search from './search'
import Type from './type'
import { styles } from './styles'

import type { Ctx } from '../../types'

function ToolBar() {
  const { $ } = useStore<Ctx>()
  const type = TYPE_DS.find(item => item.key === $.state.type)?.title

  return (
    <ToolBarComp>
      <View style={styles.action}>
        <Search />
      </View>
      <Flex style={styles.filters} justify='center' wrap='wrap'>
        <Type type={type} />
        {type === '整合' && (
          <>
            <FilterType />
            <FilterYear />
          </>
        )}
      </Flex>
      <More />
    </ToolBarComp>
  )
}

export default observer(ToolBar)
