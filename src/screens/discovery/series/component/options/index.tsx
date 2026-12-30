/*
 * @Author: czy0729
 * @Date: 2026-12-28 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 关联系列年份与工具栏设置
 */
import { useLayoutEffect } from 'react'
import { observer } from 'mobx-react'
import { ActionSheet, Divider, Switch } from '@components'
import { ItemSetting } from '@_'
import { _, useStore } from '@stores'
import Year from './year'

import type { Ctx } from '../../types'

const Content = observer(function Content({ $ }: Pick<Ctx, '$'>) {
  const pending = $.pendingFixed.get()
  useLayoutEffect(() => {
    if (pending !== null) $.scheduleFixed(pending)
  }, [$, pending])

  return (
    <>
      <Year $={$} />
      <Divider />
      <ItemSetting
        switchRow
        hd='固定工具栏'
        ft={
          <Switch
            accessibilityLabel='固定工具栏'
            testID='series.fixed'
            checked={pending ?? $.state.fixed}
            onChange={$.setFixed}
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
      title='关联系列设置'
      contentContainerStyle={_.container.bottom}
      height={_.web(740, 740 + _.bottom - _.md)}
      autoHeight
      onClose={$.onCloseOptions}
    >
      <Content $={$} />
    </ActionSheet>
  )
}

export default observer(Options)
