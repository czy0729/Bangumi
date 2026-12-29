/*
 * @Author: czy0729
 * @Date: 2026-12-19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19
 */
import { observer } from 'mobx-react'
import { Heatmap, Switch } from '@components'
import { ItemSetting } from '@_'
import { t } from '@utils/fetch'
import { IconImage } from '../../icons'
import { TEXTS } from '../ds'
import { useAsyncSwitchSetting } from '../../../hooks'
import { styles } from './styles'

import type { WithFilterProps } from '../../../types'

/** 封面高清 */
function DiscoveryHiRes({ filter }: WithFilterProps) {
  const { value, handleSwitch } = useAsyncSwitchSetting('discoveryHiRes')

  return (
    <ItemSetting
      icon={<IconImage />}
      ft={
        <Switch
          style={styles.switch}
          accessibilityLabel={TEXTS.discoveryHiRes.hd}
          testID='discoveryHiRes'
          checked={value}
          onChange={() => {
            handleSwitch()

            t('设置.切换', {
              title: '发现封面高清',
              checked: !value
            })
          }}
        />
      }
      filter={filter}
      {...TEXTS.discoveryHiRes}
    >
      <Heatmap id='设置.切换' title='发现封面高清' />
    </ItemSetting>
  )
}

export default observer(DiscoveryHiRes)
