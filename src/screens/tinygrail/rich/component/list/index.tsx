/*
 * @Author: czy0729
 * @Date: 2019-08-25 19:50:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 09:00:00
 */
import { useCallback } from 'react'
import { toJS } from 'mobx'
import { observer } from 'mobx-react'
import { ListView, Loading } from '@components'
import { _, useStore } from '@stores'
import { TINYGRAIL_LIST_PROPS } from '@tinygrail/styles'
import { TABS } from '../../ds'
import Item from '../item'
import { keyExtractor } from './utils'
import { COMPONENT } from './ds'

import type { Ctx } from '../../types'

function List({ id, title = '全部' }) {
  const { $ } = useStore<Ctx>(COMPONENT)

  const [page, limit] = id.split('/')
  const handleRenderItem = useCallback(
    ({ item, index }) => (
      <Item index={index} title={title} page={parseInt(page)} limit={parseInt(limit)} {...item} />
    ),
    [limit, page, title]
  )
  const handleRefreshHeader = useCallback(() => $.fetchRich(id), [$, id])

  const rich = $.rich(id)
  if (!rich._loaded) return <Loading style={_.container.flex} color={_.colorTinygrailText} />

  let data = rich
  if (title === TABS[1].title) {
    data = toJS(rich)
    data.list = data.list.slice().sort((a, b) => parseInt(b.share) - parseInt(a.share))
  } else if (title === TABS[2].title) {
    data = toJS(rich)
    data.list = data.list.slice().sort((a, b) => parseInt(b.total) - parseInt(a.total))
  }

  return (
    <ListView
      {...TINYGRAIL_LIST_PROPS}
      keyExtractor={keyExtractor}
      data={data}
      renderItem={handleRenderItem}
      onHeaderRefresh={handleRefreshHeader}
    />
  )
}

export default observer(List)
