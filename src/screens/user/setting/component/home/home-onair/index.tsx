/*
 * @Author: czy0729
 * @Date: 2024-04-24 11:12:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2024-04-24 12:59:51
 */
import { observer } from 'mobx-react'
import { Heatmap, Switch } from '@components'
import { ItemSetting } from '@_'
import { t } from '@utils/fetch'
import { IconClock } from '../../icons'
import styles from '../../../styles'
import { TEXTS } from '../ds'
import { useAsyncSwitchSetting } from '../../../hooks'
import { getYuqueThumbs } from '../../../utils'

import type { WithFilterProps } from '../../../types'

/** 一直显示放送时间 */
function HomeOnair({ filter }: WithFilterProps) {
  const { value, handleSwitch } = useAsyncSwitchSetting('homeOnAir')

  return (
    <ItemSetting
      icon={<IconClock />}
      ft={
        <Switch
          style={styles.switch}
          accessibilityLabel={TEXTS.homeOnAir.hd}
          testID='homeOnAir'
          checked={value}
          onChange={() => {
            handleSwitch()

            t('设置.切换', {
              title: '一直显示放送时间',
              checked: !value
            })
          }}
        />
      }
      filter={filter}
      thumb={getYuqueThumbs([
        '0/2022/png/386799/1661241773996-701bcab2-3841-4f04-be90-7fb7b6baaf6a.png',
        '0/2022/png/386799/1661241775968-cd2588bb-32e4-46d9-b59e-786c82c46cd8.png'
      ])}
      {...TEXTS.homeOnAir}
    >
      <Heatmap id='设置.切换' title='一直显示放送时间' />
    </ItemSetting>
  )
}

export default observer(HomeOnair)
