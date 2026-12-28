/*
 * @Author: czy0729
 * @Date: 2026-12-28 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 22:00:00
 *
 * 标签筛选与浏览设置
 */
import { useLayoutEffect } from 'react'
import { observer } from 'mobx-react'
import { ActionSheet, Divider, Switch } from '@components'
import { ItemSetting, ItemSettingBlock } from '@_'
import { _, useStore } from '@stores'
import useStableFn from '@utils/hooks/useStableFn'
import Choice from './choice'
import Meta from './meta'

import type { Ctx } from '../../types'

const Content = observer(function Content({ $ }: Pick<Ctx, '$'>) {
  const pending = $.pendingOptions.get()
  const list = pending?.list ?? $.state.list
  const fixed = pending?.fixed ?? $.state.fixed
  const collected = pending?.collected ?? $.state.collected

  useLayoutEffect(() => {
    if (pending) $.scheduleOptions(pending)
  }, [$, pending])

  const handleFixed = useStableFn((value: boolean) => $.setOption('fixed', value))
  const handleCollected = useStableFn((value: boolean) => $.setOption('collected', value))

  return (
    <>
      <Meta $={$} />
      <ItemSettingBlock title='条目布局'>
        <Choice $={$} list active={list} />
        <Choice $={$} list={false} active={!list} />
      </ItemSettingBlock>
      <Divider />
      <ItemSetting
        switchRow
        hd='固定工具栏'
        ft={<Switch checked={fixed} onChange={handleFixed} />}
      />
      <ItemSetting
        switchRow
        hd='显示已收藏条目'
        ft={<Switch checked={collected} onChange={handleCollected} />}
      />
    </>
  )
})

function Options() {
  const { $ } = useStore<Ctx>()
  return (
    <ActionSheet
      show={$.state.showOptions}
      title='标签设置'
      contentContainerStyle={_.container.bottom}
      height={_.web(520, 520 + _.bottom - _.md)}
      autoHeight
      onClose={$.onCloseOptions}
    >
      <Content $={$} />
    </ActionSheet>
  )
}

export default observer(Options)
