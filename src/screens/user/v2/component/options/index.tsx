/*
 * @Author: czy0729
 * @Date: 2026-12-31 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 12:00:00
 *
 * 时光机收藏浏览设置
 */
import { useLayoutEffect } from 'react'
import { observer } from 'mobx-react'
import { ActionSheet } from '@components'
import { _, systemStore, useStore } from '@stores'
import useStableFn from '@utils/hooks/useStableFn'
import { UserSettings } from '../setting'

import type { Ctx } from '../../types'

const Content = observer(function Content({ $ }: Pick<Ctx, '$'>) {
  const pending = $.pendingOptions.get()
  const pagination = pending?.userPagination ?? systemStore.setting.userPagination
  const list = pending?.list ?? systemStore.setting.userList
  const showYear = pending?.showYear ?? systemStore.setting.userShowYear

  useLayoutEffect(() => {
    if (pending) $.scheduleOptions(pending)
  }, [$, pending])

  const handlePagination = useStableFn((value: boolean) => $.setOption('userPagination', value))
  const handleList = useStableFn((value: boolean) => $.setOption('list', value))
  const handleYear = useStableFn((value: boolean) => $.setOption('showYear', value))

  return (
    <UserSettings
      filter=''
      list={list}
      showYear={showYear}
      pagination={pagination}
      onListChange={handleList}
      onPaginationChange={handlePagination}
      onShowYearChange={handleYear}
    />
  )
})

function Options() {
  const { $ } = useStore<Ctx>()
  return (
    <ActionSheet
      size='large'
      show={$.state.showOptions}
      title='时光机设置'
      contentContainerStyle={_.container.bottom}
      onClose={$.onCloseOptions}
    >
      <Content $={$} />
    </ActionSheet>
  )
}

export default observer(Options)
