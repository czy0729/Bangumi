/*
 * @Author: czy0729
 * @Date: 2019-05-25 22:57:29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * 收藏分类数据与列表生命周期
 */
import { observer } from 'mobx-react'
import { _, systemStore, useStore } from '@stores'
import { getKeyString } from '@utils'
import { useStableFn } from '@utils/hooks'
import { TABS } from '../../ds'
import Loading from '../loading'

import type { Ctx } from '../../types'
import type { Props } from './types'

function CollectionList({ page, adapter: Adapter, loading = <Loading /> }: Props) {
  const { $ } = useStore<Ctx>()
  const handleHeaderRefresh = useStableFn(async () => {
    await $.fetchIsNeedToEnd(true)
  })

  const { subjectType } = $.state
  const { list } = $
  if (!$.loadedPage(page)) return loading

  const data = $.userCollections(subjectType, TABS[page].key)
  if (!data?._loaded) return loading

  const { userGridNum, userPagination } = systemStore.setting
  return (
    <Adapter
      key={getKeyString(_.orientation, subjectType, userGridNum, list)}
      page={page}
      data={data}
      numColumns={$.numColumns}
      userPagination={userPagination}
      forwardRef={$.forwardRef}
      onHeaderRefresh={handleHeaderRefresh}
      onFooterRefresh={$.fetchUserCollections}
    />
  )
}

export default observer(CollectionList)
