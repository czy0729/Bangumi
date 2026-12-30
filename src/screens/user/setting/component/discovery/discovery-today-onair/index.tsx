/*
 * @Author: czy0729
 * @Date: 2024-04-23 22:33:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:28:59
 */
import { observer } from 'mobx-react'
import { Heatmap, Switch } from '@components'
import { ItemSetting } from '@_'
import { t } from '@utils/fetch'
import { IconCalendar } from '../../icons'
import { TEXTS } from '../ds'
import { useAsyncSwitchSetting } from '../../../hooks'

import type { WithFilterProps } from '../../../types'

/** 今日放送 */
function DiscoveryTodayOnair({ filter }: WithFilterProps) {
  const { value, handleSwitch } = useAsyncSwitchSetting('discoveryTodayOnair')

  return (
    <ItemSetting
      switchRow
      icon={<IconCalendar />}
      ft={
        <Switch
          accessibilityLabel={TEXTS.discoveryTodayOnair.hd}
          testID='discoveryTodayOnair'
          checked={value}
          onChange={() => {
            handleSwitch()

            t('设置.切换', {
              title: '发现今日放送',
              checked: !value
            })
          }}
        />
      }
      filter={filter}
      {...TEXTS.discoveryTodayOnair}
    >
      <Heatmap id='设置.切换' title='发现今日放送' />
    </ItemSetting>
  )
}

export default observer(DiscoveryTodayOnair)
