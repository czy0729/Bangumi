/*
 * @Author: czy0729
 * @Date: 2024-04-23 22:33:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-24 17:30:55
 */
import { observer } from 'mobx-react'
import { Heatmap, Switch } from '@components'
import { ItemSetting } from '@_'
import { t } from '@utils/fetch'
import { IconBell } from '../../icons'
import { TEXTS } from '../ds'
import { useAsyncSwitchSetting } from '../../../hooks'
import { styles } from './styles'

import type { WithFilterProps } from '../../../types'

/** 看板娘 Live2D 声音 */
function Live2DVoice({ filter }: WithFilterProps) {
  const { value, handleSwitch } = useAsyncSwitchSetting('live2DVoice')

  return (
    <ItemSetting
      icon={<IconBell />}
      ft={
        <Switch
          style={styles.switch}
          accessibilityLabel={TEXTS.live2DVoice.hd}
          testID='live2DVoice'
          checked={value}
          onChange={() => {
            handleSwitch()

            t('设置.切换', {
              title: 'Live2D 声音',
              checked: !value
            })
          }}
        />
      }
      filter={filter}
      sub
      {...TEXTS.live2DVoice}
    >
      <Heatmap id='设置.切换' title='Live2D 声音' />
    </ItemSetting>
  )
}

export default observer(Live2DVoice)
