/*
 * @Author: czy0729
 * @Date: 2024-04-24 08:37:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2024-04-24 08:42:15
 */
import { observer } from 'mobx-react'
import { Heatmap, Switch } from '@components'
import { ItemSetting } from '@_'
import { t } from '@utils/fetch'
import { IconCaption } from '../../icons'
import styles from '../../../styles'
import { TEXTS } from '../ds'
import { useAsyncSwitchSetting } from '../../../hooks'
import { getYuqueThumbs } from '../../../utils'

import type { WithFilterProps } from '../../../types'

/** 条目下方显示标题 */
function HomeGridTitle({ filter }: WithFilterProps) {
  const { value, handleSwitch } = useAsyncSwitchSetting('homeGridTitle')

  return (
    <ItemSetting
      icon={<IconCaption />}
      ft={
        <Switch
          style={styles.switch}
          accessibilityLabel={TEXTS.homeGridTitle.hd}
          testID='homeGridTitle'
          checked={value}
          onChange={() => {
            handleSwitch()

            t('设置.切换', {
              title: '条目下方显示标题',
              checked: !value
            })
          }}
        />
      }
      filter={filter}
      thumb={getYuqueThumbs([
        '0/2023/png/386799/1678163227317-132cc2a7-cc59-4857-80e4-1f3514bc2b54.png',
        '0/2023/png/386799/1678163282725-900bfed3-3d91-466e-ba92-cf62079b69bb.png'
      ])}
      sub
      {...TEXTS.homeGridTitle}
    >
      <Heatmap id='设置.切换' title='条目下方显示标题' />
    </ItemSetting>
  )
}

export default observer(HomeGridTitle)
