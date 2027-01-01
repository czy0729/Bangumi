/*
 * @Author: czy0729
 * @Date: 2026-12-31 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 12:00:00
 *
 * 索引浏览设置
 */
import { useLayoutEffect } from 'react'
import { observer } from 'mobx-react'
import { ActionSheet, Divider, Switch } from '@components'
import { ItemSetting, ItemSettingBlock } from '@_'
import { _, useStore } from '@stores'
import { syncS2T } from '@utils/async'
import useStableFn from '@utils/hooks/useStableFn'
import { TEXT_MENU_GRID, TEXT_MENU_LIST } from '@constants'

import type { Ctx } from '../../types'

const Content = observer(function Content({ $ }: Pick<Ctx, '$'>) {
  const pending = $.pendingOptions.get()
  const list = (pending?.layout ?? $.state.layout) === 'list'
  const fixed = pending?.fixed ?? $.state.fixed
  const collected = pending?.collected ?? $.state.collected

  useLayoutEffect(() => {
    if (pending) $.scheduleOptions(pending)
  }, [$, pending])

  const handleList = useStableFn(() => $.setOption('layout', 'list'))
  const handleGrid = useStableFn(() => $.setOption('layout', 'grid'))
  const handleFixed = useStableFn((value: boolean) => $.setOption('fixed', value))
  const handleCollected = useStableFn((value: boolean) => $.setOption('collected', value))

  return (
    <>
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
            testID='browser.fixed'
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
            testID='browser.collected'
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
      size='auto'
      show={$.state.showOptions}
      title='索引设置'
      contentContainerStyle={_.container.bottom}
      onClose={$.onCloseOptions}
    >
      <Content $={$} />
    </ActionSheet>
  )
}

export default observer(Options)
