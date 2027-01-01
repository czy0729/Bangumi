/*
 * @Author: czy0729
 * @Date: 2019-05-26 02:46:44
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-05-09 00:21:26
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, ToolBar as ToolBarComp } from '@components'
import { systemStore, useStore } from '@stores'
import { stl } from '@utils'
import Filter from '../filter'
import More from './more'
import Pagination from './pagination'
import Search from './search'
import Sort from './sort'
import Tag from './tag'
import { styles } from './styles'

import type { Ctx } from '../../types'
import type { Props } from './types'

function ToolBar({ page, pageCurrent, pageTotal, onRefreshOffset }: Props) {
  const { $ } = useStore<Ctx>()

  return (
    <View style={stl(styles.container, $.list && styles.list)}>
      <ToolBarComp>
        <View style={styles.action} />
        <Flex style={styles.filters} justify='center' wrap='wrap'>
          <Sort />
          <Tag page={page} />
          {systemStore.setting.userPagination && (
            <Pagination pageCurrent={pageCurrent} pageTotal={pageTotal} />
          )}
          <Search />
        </Flex>
        <More onRefreshOffset={onRefreshOffset} />
      </ToolBarComp>
      <Filter page={page} />
    </View>
  )
}

export default observer(ToolBar)
