/*
 * @Author: czy0729
 * @Date: 2026-05-05 22:47:42
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:31:27
 */
import { observer } from 'mobx-react'
import { Heatmap } from '@components'
import { ItemSetting, SettingText } from '@_'
import Stores, { _, userStore } from '@stores'
import { useNavigation } from '@utils/hooks'
import { t } from '@utils/fetch'
import { IconLogOut } from '../../icons'
import { TEXTS } from '../ds'

import type { Props } from './types'

/** 登出 */
function Logout({ filter, setFalse }: Props) {
  const navigation = useNavigation()

  // 未登录时没有可退出的会话
  if (!userStore.isLogin) return null

  return (
    <ItemSetting
      icon={<IconLogOut color={_.colorDanger} />}
      arrow
      highlight
      filter={filter}
      onPress={() => {
        t('设置.退出登陆')

        setFalse()

        setTimeout(() => {
          Stores.logout(navigation)
        }, 160)
      }}
      {...TEXTS.logout}
      hd={
        <SettingText role='heading' tone='danger' filter={filter}>
          {TEXTS.logout.hd}
        </SettingText>
      }
    >
      <Heatmap id='设置.退出登陆' />
    </ItemSetting>
  )
}

export default observer(Logout)
