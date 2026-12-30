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
import { syncS2T } from '@utils/async'
import useStableFn from '@utils/hooks/useStableFn'
import { TEXT_MENU_GRID, TEXT_MENU_LIST } from '@constants'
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

  const handleList = useStableFn(() => $.setOption('list', true))
  const handleGrid = useStableFn(() => $.setOption('list', false))
  const handleFixed = useStableFn((value: boolean) => $.setOption('fixed', value))
  const handleCollected = useStableFn((value: boolean) => $.setOption('collected', value))

  return (
    <>
      <Meta $={$} />
      <ItemSettingBlock title='条目布局'>
        <ItemSettingBlock.Item
          preview='list'
          title={TEXT_MENU_LIST}
          active={list}
          onPress={handleList}
        />
        <ItemSettingBlock.Item
          preview='grid'
          title={TEXT_MENU_GRID}
          active={!list}
          onPress={handleGrid}
        />
      </ItemSettingBlock>
      <Divider />
      <ItemSetting
        switchRow
        hd='固定工具栏'
        ft={
          <Switch
            testID='tag.fixed'
            accessibilityLabel={syncS2T('固定工具栏')}
            checked={fixed}
            onChange={handleFixed}
          />
        }
      />
      <ItemSetting
        switchRow
        hd='显示已收藏条目'
        ft={
          <Switch
            testID='tag.collected'
            accessibilityLabel={syncS2T('显示已收藏条目')}
            checked={collected}
            onChange={handleCollected}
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
