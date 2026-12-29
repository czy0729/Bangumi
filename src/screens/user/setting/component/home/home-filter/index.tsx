/*
 * @Author: czy0729
 * @Date: 2024-04-24 13:02:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2024-04-24 13:02:58
 */
import { observer } from 'mobx-react'
import { Heatmap, Switch } from '@components'
import { ItemSetting } from '@_'
import { t } from '@utils/fetch'
import { IconFilter } from '../../icons'
import styles from '../../../styles'
import { TEXTS } from '../ds'
import { useAsyncSwitchSetting } from '../../../hooks'
import { getYuqueThumbs } from '../../../utils'

import type { WithFilterProps } from '../../../types'

/** 列表搜索框 */
function HomeFilter({ filter }: WithFilterProps) {
  const { value, handleSwitch } = useAsyncSwitchSetting('homeFilter')

  return (
    <ItemSetting
      icon={<IconFilter />}
      ft={
        <Switch
          style={styles.switch}
          accessibilityLabel={TEXTS.homeFilter.hd}
          testID='homeFilter'
          checked={value}
          onChange={() => {
            handleSwitch()

            t('设置.切换', {
              title: '显示列表搜索框',
              checked: !value
            })
          }}
        />
      }
      filter={filter}
      thumb={getYuqueThumbs([
        '0/2022/png/386799/1661060312559-a94c0975-3b5e-4623-bfd2-9e00aedc4e59.png',
        '0/2022/png/386799/1661060318569-a7c55607-7a61-489f-ae6a-7bad94a6bb41.png'
      ])}
      {...TEXTS.homeFilter}
    >
      <Heatmap id='设置.切换' title='显示列表搜索框' />
    </ItemSetting>
  )
}

export default observer(HomeFilter)
