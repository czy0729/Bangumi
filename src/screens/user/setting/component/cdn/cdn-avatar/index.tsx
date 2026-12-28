/*
 * @Author: czy0729
 * @Date: 2024-04-21 04:57:20
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-28 00:28:37
 */
import { observer } from 'mobx-react'
import { Heatmap, Switch } from '@components'
import { ItemSetting } from '@_'
import { syncS2T } from '@utils/async'
import { IconUser } from '../../icons'
import { TEXTS } from '../ds'
import { useCDNAvatar } from './hooks'

import type { WithFilterProps } from '../../../types'

function CDNAvatar({ filter }: WithFilterProps) {
  const { value, busy, error, handleChange } = useCDNAvatar()

  return (
    <ItemSetting
      switchRow
      switchStatus={busy ? '正在检查权限…' : ''}
      switchError={error}
      icon={<IconUser />}
      ft={
        <Switch
          checked={value}
          busy={busy}
          accessibilityLabel={syncS2T(TEXTS.cdnAvatarV2.hd)}
          testID='cdnAvatarV2'
          onChange={handleChange}
        />
      }
      filter={filter}
      sub
      {...TEXTS.cdnAvatarV2}
    >
      <Heatmap id='设置.切换' title='头像加速' />
    </ItemSetting>
  )
}

export default observer(CDNAvatar)
