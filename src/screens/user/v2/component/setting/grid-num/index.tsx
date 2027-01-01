/*
 * @Author: czy0729
 * @Date: 2024-04-26 04:16:44
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:28:59
 */
import { observer } from 'mobx-react'
import { Heatmap } from '@components'
import { ItemSetting, ItemSettingSegmented } from '@_'
import { t } from '@utils/fetch'
import { SETTING_USER_GRID_NUM } from '@constants'
import { IconGrid } from '@screens/user/setting/component/icons'
import { TEXTS } from '../ds'
import { useAsyncSetSetting } from '@screens/user/setting/hooks'
import { getYuqueThumbs } from '@screens/user/setting/utils'

import type { WithFilterProps } from '@screens/user/setting/types'

/** 网格布局个数 */
function UserGridNum({ filter }: WithFilterProps) {
  const { value, handleSet } = useAsyncSetSetting('userGridNum')

  return (
    <ItemSetting
      icon={<IconGrid />}
      ft={
        <ItemSettingSegmented
          values={SETTING_USER_GRID_NUM.map(({ label }) => label)}
          selectedIndex={SETTING_USER_GRID_NUM.findIndex(item => item.value == value)}
          onValueChange={label => {
            handleSet(label)

            t('设置.切换', {
              title: '网格布局个数',
              label
            })
          }}
        />
      }
      filter={filter}
      thumb={getYuqueThumbs([
        '0/2022/png/386799/1661208352105-3fa86285-01cd-4d4d-9a1b-cc45f70ef80f.png',
        '0/2022/png/386799/1661208356246-d2be037e-2770-4d8c-911f-3ce549dc46b0.png',
        '0/2022/png/386799/1661208362277-16206efc-d59d-49a1-b023-b3a9626ff2c3.png'
      ])}
      {...TEXTS.userGridNum}
    >
      <Heatmap id='设置.切换' title='网格布局个数' />
    </ItemSetting>
  )
}

export default observer(UserGridNum)
