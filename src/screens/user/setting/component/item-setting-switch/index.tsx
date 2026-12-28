/*
 * @Author: czy0729
 * @Date: 2025-04-11 16:32:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-24 18:13:44
 */
import { observer } from 'mobx-react'
import { Heatmap, Switch } from '@components'
import { ItemSetting } from '@_'
import { syncS2T } from '@utils/async'
import { t } from '@utils/fetch'
import useStableFn from '@utils/hooks/useStableFn'
import { useAsyncSwitchSetting } from '../../hooks'
import { getYuqueThumbs } from '../../utils'

import type { Props } from './types'

function ItemSettingSwitch({
  setting,
  filter = '',
  thumb,
  icon,
  hd = '',
  information = '',
  reverse = false
}: Props) {
  const { value, handleSwitch } = useAsyncSwitchSetting(setting)
  const current = reverse ? !value : value

  const handleChange = useStableFn((next: boolean) => {
    if (!handleSwitch(reverse ? !next : next)) return

    t('设置.切换', { title: hd, checked: next })
  })

  return (
    <ItemSetting
      switchRow
      icon={icon}
      hd={hd}
      information={information}
      ft={
        <Switch
          key={setting}
          checked={current}
          accessibilityLabel={syncS2T(hd)}
          testID={setting}
          onChange={handleChange}
        />
      }
      filter={filter}
      thumb={thumb ? getYuqueThumbs(thumb) : undefined}
    >
      <Heatmap id='设置.切换' title={hd} />
    </ItemSetting>
  )
}

export default observer(ItemSettingSwitch)
