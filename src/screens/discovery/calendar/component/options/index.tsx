/*
 * @Author: czy0729
 * @Date: 2026-12-28 17:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 20:00:00
 *
 * 每日放送设置
 */
import { useLayoutEffect } from 'react'
import { observer } from 'mobx-react'
import { ActionSheet, Divider, Switch } from '@components'
import { ItemSetting, ItemSettingBlock } from '@_'
import { _, useStore } from '@stores'
import { syncS2T } from '@utils/async'
import useStableFn from '@utils/hooks/useStableFn'
import {
  DAY_START_HOUR,
  LAYOUT_DS,
  TEXT_LATE_NIGHT,
  TEXT_SINGLE_DAY,
  TEXT_UNKNOWN_ONAIR
} from '../../ds'
import DatePreview from './date-preview'

import type { Ctx } from '../../types'

const Content = observer(function Content({ $ }: Pick<Ctx, '$'>) {
  const pending = $.pendingOptions.get()
  const singleDay = pending?.singleDay ?? $.state.singleDay
  const layout = pending?.layout ?? $.state.layout
  const type = pending?.type ?? $.state.type
  const expand = pending?.expand ?? $.state.expand
  const lateNight = pending?.lateNight ?? $.state.lateNight

  useLayoutEffect(() => {
    if (pending) $.scheduleOptions(pending)
  }, [$, pending])

  const handleWeek = useStableFn(() => $.setOption('singleDay', false))
  const handleDay = useStableFn(() => $.setOption('singleDay', true))
  const handleList = useStableFn(() => $.setOption('layout', 'list'))
  const handleGrid = useStableFn(() => $.setOption('layout', 'grid'))
  const handleType = useStableFn((value: boolean) => $.setOption('type', value ? 'collect' : 'all'))
  const handleExpand = useStableFn((value: boolean) => $.setOption('expand', value))
  const handleLateNight = useStableFn((value: boolean) => $.setOption('lateNight', value))

  return (
    <>
      <ItemSettingBlock title='浏览方式'>
        <ItemSettingBlock.Item
          preview={<DatePreview singleDay={false} />}
          title='整周平铺'
          active={!singleDay}
          onPress={handleWeek}
        />
        <ItemSettingBlock.Item
          preview={<DatePreview singleDay />}
          title={TEXT_SINGLE_DAY}
          active={singleDay}
          onPress={handleDay}
        />
      </ItemSettingBlock>
      <ItemSettingBlock title='条目布局'>
        {LAYOUT_DS.map(({ key, title }) => (
          <ItemSettingBlock.Item
            key={key}
            preview={key}
            title={title}
            active={layout === key}
            onPress={key === 'list' ? handleList : handleGrid}
          />
        ))}
      </ItemSettingBlock>
      <Divider />
      <ItemSetting
        switchRow
        hd='仅显示收藏'
        ft={
          <Switch
            testID='calendar.type'
            accessibilityLabel={syncS2T('仅显示收藏')}
            checked={type === 'collect'}
            onChange={handleType}
          />
        }
      />
      <ItemSetting
        switchRow
        hd={`显示${TEXT_UNKNOWN_ONAIR}`}
        ft={
          <Switch
            testID='calendar.expand'
            accessibilityLabel={syncS2T(`显示${TEXT_UNKNOWN_ONAIR}`)}
            checked={expand}
            onChange={handleExpand}
          />
        }
      />
      <ItemSetting
        switchRow
        hd={TEXT_LATE_NIGHT}
        information={`凌晨 ${DAY_START_HOUR} 点前算作前一天，01:30 显示为 25:30`}
        ft={
          <Switch
            testID='calendar.lateNight'
            accessibilityLabel={syncS2T(TEXT_LATE_NIGHT)}
            checked={lateNight}
            onChange={handleLateNight}
          />
        }
      />
    </>
  )
})

function Options() {
  const { $ } = useStore<Ctx>()
  useLayoutEffect(() => () => $.flushOptions(), [$])

  return (
    <ActionSheet
      show={$.state.showOptions}
      title='放送设置'
      contentContainerStyle={_.container.bottom}
      height={_.web(660, 660 + _.bottom - _.md)}
      autoHeight
      onClose={$.onCloseOptions}
    >
      <Content $={$} />
    </ActionSheet>
  )
}

export default observer(Options)
