/*
 * @Author: czy0729
 * @Date: 2024-04-25 04:56:37
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-01-08 09:21:57
 */
import { observer } from 'mobx-react'
import { Heatmap, Switch, Touchable } from '@components'
import { ItemSetting } from '@_'
import { uiStore } from '@stores'
import { t } from '@utils/fetch'
import { IconPopover } from '../../icons'
import commonStyles from '../../../styles'
import { TEXTS } from '../ds'
import { useAsyncSwitchSetting } from '../../../hooks'

import type { WithFilterProps } from '../../../types'

/** 显示缩略信息 */
function TimelinePopable({ filter }: WithFilterProps) {
  const { value, handleSwitch } = useAsyncSwitchSetting('timelinePopable')

  return (
    <>
      <ItemSetting
        icon={<IconPopover />}
        ft={
          <Switch
            style={commonStyles.switch}
            accessibilityLabel={TEXTS.timelinePopable.hd}
            testID='timelinePopable'
            checked={value}
            onChange={() => {
              handleSwitch()

              t('设置.切换', {
                title: '显示缩略信息',
                checked: !value
              })
            }}
          />
        }
        filter={filter}
        {...TEXTS.timelinePopable}
      >
        <Heatmap id='设置.切换' title='显示缩略信息' />
      </ItemSetting>
      <Touchable
        style={commonStyles.closePopablePlaceholder}
        withoutFeedback
        onPress={() => {
          uiStore.closePopableSubject()
        }}
      />
    </>
  )
}

export default observer(TimelinePopable)
