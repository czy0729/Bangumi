/*
 * @Author: czy0729
 * @Date: 2024-04-24 08:18:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:28:59
 */
import { observer } from 'mobx-react'
import { Heatmap } from '@components'
import { ItemSetting, ItemSettingSegmented } from '@_'
import { t } from '@utils/fetch'
import { MODEL_SETTING_HOME_GRID_COVER_LAYOUT, SETTING_HOME_GRID_COVER_LAYOUT } from '@constants'
import { IconShape } from '../../icons'
import { TEXTS } from '../ds'
import { useAsyncSetSetting } from '../../../hooks'
import { getYuqueThumbs } from '../../../utils'

import type { WithFilterProps } from '../../../types'

/** 封面形状 */
function HomeGridCoverLayout({ filter }: WithFilterProps) {
  const { value, handleSet } = useAsyncSetSetting('homeGridCoverLayout')

  return (
    <ItemSetting
      icon={<IconShape />}
      ft={
        <ItemSettingSegmented
          values={SETTING_HOME_GRID_COVER_LAYOUT.map(({ label }) => label)}
          selectedIndex={SETTING_HOME_GRID_COVER_LAYOUT.findIndex(item => item.value === value)}
          onValueChange={label => {
            handleSet(MODEL_SETTING_HOME_GRID_COVER_LAYOUT.getValue(label))

            t('设置.切换', {
              title: '封面形状',
              label
            })
          }}
        />
      }
      filter={filter}
      thumb={getYuqueThumbs([
        '0/2022/png/386799/1661062400888-2f305de2-9e5a-40ac-a878-1294c4de40fa.png',
        '0/2022/png/386799/1661062406213-0d748359-9e14-41e3-88a2-eeea58a1617c.png'
      ])}
      sub
      {...TEXTS.homeGridCoverLayout}
    >
      <Heatmap id='设置.切换' title='封面形状' />
    </ItemSetting>
  )
}

export default observer(HomeGridCoverLayout)
