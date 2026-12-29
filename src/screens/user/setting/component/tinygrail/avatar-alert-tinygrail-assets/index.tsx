/*
 * @Author: czy0729
 * @Date: 2025-05-16 15:07:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-05-16 15:12:23
 */
import { observer } from 'mobx-react'
import { Heatmap, Switch } from '@components'
import { ItemSetting } from '@_'
import { t } from '@utils/fetch'
import { IconCoins } from '../../icons'
import styles from '../../../styles'
import { TEXTS } from '../ds'
import { useAsyncSwitchSetting } from '../../../hooks'

import type { WithFilterProps } from '../../../types'

/** 在全局中, 是否长按用户头像也显示小圣杯缩略资产 */
function AvatarAlertTinygrailAssets({ filter }: WithFilterProps) {
  const { value, handleSwitch } = useAsyncSwitchSetting('avatarAlertTinygrailAssets')

  return (
    <ItemSetting
      icon={<IconCoins />}
      ft={
        <Switch
          style={styles.switch}
          accessibilityLabel={TEXTS.avatarAlertTinygrailAssets.hd}
          testID='avatarAlertTinygrailAssets'
          checked={value}
          onChange={() => {
            handleSwitch()

            t('设置.切换', {
              title: '缩略资产',
              checked: !value
            })
          }}
        />
      }
      filter={filter}
      {...TEXTS.avatarAlertTinygrailAssets}
    >
      <Heatmap id='设置.切换' title='缩略资产' />
    </ItemSetting>
  )
}

export default observer(AvatarAlertTinygrailAssets)
