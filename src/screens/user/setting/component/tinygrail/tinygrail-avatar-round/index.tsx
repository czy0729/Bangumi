/*
 * @Author: czy0729
 * @Date: 2026-12-23 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:28:59
 *
 * 小圣杯角色头像圆形
 */
import { observer } from 'mobx-react'
import { Heatmap, Switch } from '@components'
import { ItemSetting } from '@_'
import { t } from '@utils/fetch'
import { IconCircle } from '../../icons'
import { TEXTS } from '../ds'
import { useAsyncSwitchSetting } from '../../../hooks'

import type { WithFilterProps } from '../../../types'

function TinygrailAvatarRound({ filter }: WithFilterProps) {
  const { value, handleSwitch } = useAsyncSwitchSetting('tinygrailAvatarRound')

  return (
    <ItemSetting
      switchRow
      icon={<IconCircle />}
      ft={
        <Switch
          accessibilityLabel={TEXTS.tinygrailAvatarRound.hd}
          testID='tinygrailAvatarRound'
          checked={value}
          onChange={() => {
            handleSwitch()

            t('设置.切换', {
              title: '角色头像圆形',
              checked: !value
            })
          }}
        />
      }
      filter={filter}
      {...TEXTS.tinygrailAvatarRound}
    >
      <Heatmap id='设置.切换' title='角色头像圆形' />
    </ItemSetting>
  )
}

export default observer(TinygrailAvatarRound)
