/*
 * @Author: czy0729
 * @Date: 2024-04-24 09:34:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:31:27
 */
import { observer } from 'mobx-react'
import { Heatmap } from '@components'
import { ItemSettingBlock } from '@_'
import { t } from '@utils/fetch'
import { SETTING_HOME_COUNT_VIEW } from '@constants'
import { HOME_COUNT_VIEW, TEXTS } from '../ds'
import { useAsyncSetSetting } from '../../../hooks'
import { IconHash } from '../../icons'

import type { WithFilterProps } from '../../../types'

/** 放送数字显示 */
function HomeCountView({ filter }: WithFilterProps) {
  const { value, handleSet } = useAsyncSetSetting('homeCountView')

  return (
    <ItemSettingBlock compact icon={<IconHash />} filter={filter} {...TEXTS.homeCountView}>
      {SETTING_HOME_COUNT_VIEW.map(item => (
        <ItemSettingBlock.Item
          key={item.value}
          title={item.label}
          information={HOME_COUNT_VIEW[item.label]}
          active={value === item.value}
          filter={filter}
          onPress={() => {
            if (value === item.value) return

            handleSet(item.label)

            t('设置.切换', {
              title: '放送数字显示',
              label: item.label
            })
          }}
        />
      ))}
      <Heatmap id='设置.切换' title='放送数字显示' />
    </ItemSettingBlock>
  )
}

export default observer(HomeCountView)
