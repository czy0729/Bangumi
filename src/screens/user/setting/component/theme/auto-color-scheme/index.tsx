/*
 * @Author: czy0729
 * @Date: 2024-04-20 00:42:34
 * @Last Modified by:   czy0729
 * @Last Modified time: 2024-04-20 00:42:34
 */
import { Appearance } from 'react-native'
import { observer } from 'mobx-react'
import { Heatmap, Switch } from '@components'
import { ItemSetting } from '@_'
import { _ } from '@stores'
import { syncS2T } from '@utils/async'
import { t } from '@utils/fetch'
import useStableFn from '@utils/hooks/useStableFn'
import { IconSmartphone } from '../../icons'
import { TEXTS } from '../ds'
import { useAsyncSwitchSetting } from '../../../hooks'

import type { WithFilterProps } from '../../../types'

/** 跟随系统 */
function AutoColorScheme({ filter }: WithFilterProps) {
  const { value, handleSwitch } = useAsyncSwitchSetting('autoColorScheme')

  const handleChange = useStableFn((next: boolean) => {
    if (!handleSwitch(next)) return

    if (next) {
      const mode = Appearance.getColorScheme()
      if ((mode === 'light' || mode === 'dark') && mode !== _.mode) _.toggleMode(mode)
    }

    t('设置.切换', { title: '跟随系统', checked: next })
  })

  return (
    <ItemSetting
      switchRow
      icon={<IconSmartphone />}
      ft={
        <Switch
          checked={value}
          accessibilityLabel={syncS2T(TEXTS.autoColorScheme.hd)}
          testID='autoColorScheme'
          onChange={handleChange}
        />
      }
      filter={filter}
      {...TEXTS.autoColorScheme}
    >
      <Heatmap id='设置.切换' title='跟随系统' />
    </ItemSetting>
  )
}

export default observer(AutoColorScheme)
