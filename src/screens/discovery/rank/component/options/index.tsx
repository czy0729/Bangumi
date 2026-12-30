/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 排行榜筛选与浏览设置
 */
import { useLayoutEffect } from 'react'
import { observer } from 'mobx-react'
import { ActionSheet, Divider, Switch } from '@components'
import { ItemSetting, ItemSettingBlock } from '@_'
import { _, useStore } from '@stores'
import useStableFn from '@utils/hooks/useStableFn'
import {
  TEXT_MENU_GRID,
  TEXT_MENU_LIST,
  TEXT_MENU_LIST_FOOTER_REFRESH,
  TEXT_MENU_LIST_PAGINATION
} from '@constants'
import Filters from './filters'

import type { Ctx } from '../../types'

const Content = observer(function Content({ $ }: Pick<Ctx, '$'>) {
  const pending = $.pendingOptions.get()
  const pagination = pending?.pagination ?? $.state.pagination
  const list = pending?.list ?? $.state.list
  const fixed = pending?.fixed ?? $.state.fixed
  const fixedPagination = pending?.fixedPagination ?? $.state.fixedPagination
  const collected = pending?.collected ?? $.state.collected

  useLayoutEffect(() => {
    if (pending) $.scheduleOptions(pending)
  }, [$, pending])

  const handleList = useStableFn(() => $.setOptions({ list: true }))
  const handleGrid = useStableFn(() => $.setOptions({ list: false }))
  const handlePages = useStableFn(() => $.setOptions({ pagination: true }))
  const handleContinuous = useStableFn(() => $.setOptions({ pagination: false }))
  const handleFixed = useStableFn((value: boolean) => $.setOptions({ fixed: value }))
  const handlePagination = useStableFn((value: boolean) => $.setOptions({ fixedPagination: value }))
  const handleCollected = useStableFn((value: boolean) => $.setOptions({ collected: value }))

  return (
    <>
      <Filters $={$} pending={pending} />
      <ItemSettingBlock title='加载方式'>
        <ItemSettingBlock.Item
          preview='pagination'
          title={TEXT_MENU_LIST_PAGINATION}
          active={pagination}
          onPress={handlePages}
        />
        <ItemSettingBlock.Item
          preview='continuous'
          title={TEXT_MENU_LIST_FOOTER_REFRESH}
          active={!pagination}
          onPress={handleContinuous}
        />
      </ItemSettingBlock>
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
            accessibilityLabel='固定工具栏'
            testID='fixed'
            checked={fixed}
            onChange={handleFixed}
          />
        }
      />
      {pagination && (
        <ItemSetting
          switchRow
          hd='固定分页器'
          ft={
            <Switch
              accessibilityLabel='固定分页器'
              testID='fixedPagination'
              checked={fixedPagination}
              onChange={handlePagination}
            />
          }
        />
      )}
      <ItemSetting
        switchRow
        hd='显示已收藏条目'
        ft={
          <Switch
            accessibilityLabel='显示已收藏条目'
            testID='collected'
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
      title='排行榜设置'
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
