/*
 * @Author: czy0729
 * @Date: 2026-12-28 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 目录关键字与固定设置
 */
import { useLayoutEffect } from 'react'
import { observer } from 'mobx-react'
import { ActionSheet, Switch } from '@components'
import { ItemSetting } from '@_'
import { _, useStore } from '@stores'
import useStableFn from '@utils/hooks/useStableFn'
import FilterKey from './filter-key'

import type { Ctx } from '../../types'

const Content = observer(function Content({ $ }: Pick<Ctx, '$'>) {
  const pending = $.pendingFixed.get()
  const fixedFilter = pending?.fixedFilter ?? $.state.fixedFilter
  const fixedPagination = pending?.fixedPagination ?? $.state.fixedPagination

  useLayoutEffect(() => {
    if (pending) $.scheduleFixed(pending)
  }, [$, pending])

  const handleFilter = useStableFn((value: boolean) => $.setFixed('fixedFilter', value))
  const handlePagination = useStableFn((value: boolean) => $.setFixed('fixedPagination', value))

  return (
    <>
      {$.state.type === 'advance' && <FilterKey $={$} />}
      <ItemSetting
        switchRow
        hd='固定工具栏'
        ft={
          <Switch
            accessibilityLabel='固定工具栏'
            testID='catalog.fixedFilter'
            checked={fixedFilter}
            onChange={handleFilter}
          />
        }
      />
      <ItemSetting
        switchRow
        hd='固定分页器'
        ft={
          <Switch
            accessibilityLabel='固定分页器'
            testID='catalog.fixedPagination'
            checked={fixedPagination}
            onChange={handlePagination}
          />
        }
      />
    </>
  )
})

function Options() {
  const { $ } = useStore<Ctx>()
  return (
    <ActionSheet
      show={$.state.showOptions}
      title='目录设置'
      contentContainerStyle={_.container.bottom}
      height={_.web(840, 840 + _.bottom - _.md)}
      autoHeight
      onClose={$.onCloseOptions}
    >
      <Content $={$} />
    </ActionSheet>
  )
}

export default observer(Options)
