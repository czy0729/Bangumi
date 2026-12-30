/*
 * @Author: czy0729
 * @Date: 2026-03-10 00:53:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:28:59
 */
import { observer } from 'mobx-react'
import { Heatmap } from '@components'
import { ItemSetting, ItemSettingSegmented } from '@_'
import { t } from '@utils/fetch'
import { TEXTS } from '../ds'
import { useAsyncSetSetting } from '../../../hooks'
import { IconResize } from '../../icons'
import { DATA } from './ds'

import type { WithFilterProps } from '../../../types'

/** 看板娘 Live2D 大小 */
function Live2DScale({ filter }: WithFilterProps) {
  const { value, handleSet } = useAsyncSetSetting('live2dScale')

  return (
    <ItemSetting
      icon={<IconResize />}
      ft={
        <ItemSettingSegmented
          values={DATA}
          selectedIndex={DATA.findIndex(item => item === value)}
          onValueChange={label => {
            handleSet(label)

            t('设置.切换', {
              title: 'Live2d 大小',
              label
            })
          }}
        />
      }
      filter={filter}
      sub
      {...TEXTS.live2dScale}
    >
      <Heatmap id='设置.切换' title='Live2d 大小' />
    </ItemSetting>
  )
}

export default observer(Live2DScale)
