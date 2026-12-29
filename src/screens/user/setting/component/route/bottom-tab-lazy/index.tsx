/*
 * @Author: czy0729
 * @Date: 2024-04-24 13:42:06
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-24 18:25:43
 */
import { observer } from 'mobx-react'
import { Heatmap, Switch } from '@components'
import { ItemSetting } from '@_'
import { t } from '@utils/fetch'
import commonStyles from '../../../styles'
import { TEXTS } from '../ds'
import { useAsyncSwitchSetting } from '../../../hooks'
import { IconTabLazy } from '../../icons'

import type { WithFilterProps } from '../../../types'

/** 震动反馈 */
function BottomTabLazy({ filter }: WithFilterProps) {
  const { value, handleSwitch } = useAsyncSwitchSetting('bottomTabLazy')

  return (
    <ItemSetting
      icon={<IconTabLazy />}
      ft={
        <Switch
          style={commonStyles.switch}
          accessibilityLabel={TEXTS.bottomTabLazy.hd}
          testID='bottomTabLazy'
          checked={value}
          onChange={() => {
            handleSwitch()

            t('设置.切换', {
              title: '底栏页面懒加载',
              checked: !value
            })
          }}
        />
      }
      filter={filter}
      {...TEXTS.bottomTabLazy}
    >
      <Heatmap id='设置.切换' title='底栏页面懒加载' />
    </ItemSetting>
  )
}

export default observer(BottomTabLazy)
