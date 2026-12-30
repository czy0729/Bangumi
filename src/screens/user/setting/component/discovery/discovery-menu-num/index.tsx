/*
 * @Author: czy0729
 * @Date: 2024-04-23 22:07:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:28:59
 */
import { observer } from 'mobx-react'
import { Heatmap } from '@components'
import { ItemSetting, ItemSettingSegmented } from '@_'
import { t } from '@utils/fetch'
import { IconGrid } from '../../icons'
import { TEXTS } from '../ds'
import { useAsyncSetSetting } from '../../../hooks'

import type { WithFilterProps } from '../../../types'

/** 菜单每行个数 */
function DiscoveryMenuNum({ filter }: WithFilterProps) {
  const { value, handleSet } = useAsyncSetSetting('discoveryMenuNum')

  return (
    <ItemSetting
      icon={<IconGrid />}
      ft={
        <ItemSettingSegmented
          values={['4', '5']}
          selectedIndex={value == 4 ? 0 : 1}
          onValueChange={label => {
            handleSet(value == 4 ? 5 : 4)

            t('设置.切换', {
              title: '发现菜单个数',
              label
            })
          }}
        />
      }
      filter={filter}
      {...TEXTS.discoveryMenuNum}
    >
      <Heatmap id='设置.切换' title='菜单每行个数' />
    </ItemSetting>
  )
}

export default observer(DiscoveryMenuNum)
