/*
 * @Author: czy0729
 * @Date: 2019-05-25 22:57:29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 *
 * 安卓嵌套滚动列表
 */
import { observer } from 'mobx-react'
import { Loading } from '@components'
import CollectionList from '../../component/collection-list'
import List from '../../component/collection-list/list'
import { useNestedList } from './hooks'
import { memoStyles } from './styles'

import type { ListProps } from '../../component/collection-list/types'

const NestedList = observer((props: ListProps) => {
  const scroll = useNestedList(props)
  const styles = memoStyles()
  return (
    <List
      {...props}
      {...scroll}
      nestedScrollEnabled
      contentContainerStyle={props.numColumns ? styles.grid : styles.list}
    />
  )
})

function Scene({ page }: Pick<ListProps, 'page'>) {
  const styles = memoStyles()
  return (
    <CollectionList page={page} adapter={NestedList} loading={<Loading style={styles.loading} />} />
  )
}

export default observer(Scene)
