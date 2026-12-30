/*
 * @Author: czy0729
 * @Date: 2024-04-23 20:52:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:31:27
 */
import { observer } from 'mobx-react'
import { Heatmap } from '@components'
import { ItemSetting } from '@_'
import { systemStore, userStore } from '@stores'
import { t } from '@utils/fetch'
import { useNavigation } from '@utils/hooks'
import { TEXT_UPDATE_QIAFAN } from '@constants'
import { IconGift } from '../../icons'

import type { WithFilterProps } from '../../../types'

/** 投食 */
function Qiafan({ filter }: WithFilterProps) {
  const navigation = useNavigation()

  let amount = 0
  if (systemStore.advance) {
    amount = systemStore.advanceAmount(userStore.myUserId, userStore.myId)
  }

  return (
    <ItemSetting
      icon={<IconGift />}
      hd={userStore.isLimit ? '关于' : '投食'}
      arrow
      highlight
      information={
        systemStore.advance &&
        `已收到巨款${amount ? ` (¥${amount})` : ''}，已成为高级用户，感谢支持`
      }
      informationType='success'
      filter={filter}
      ft={TEXT_UPDATE_QIAFAN}
      onPress={() => {
        navigation.push('Qiafan')

        t('设置.跳转', {
          to: 'Qiafan'
        })
      }}
    >
      <Heatmap id='设置.跳转' to='Qiafan' alias='投食' />
    </ItemSetting>
  )
}

export default observer(Qiafan)
