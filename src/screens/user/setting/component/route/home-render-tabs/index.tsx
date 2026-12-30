/*
 * @Author: czy0729
 * @Date: 2024-04-23 03:21:35
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:31:27
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Heatmap } from '@components'
import { ItemSettingBlock } from '@_'
import { systemStore } from '@stores'
import { ITEMS, TEXTS } from '../ds'
import { useAsyncSetSetting } from '../../../hooks'
import { IconGrid } from '../../icons'
import Item from './item'
import { memoStyles } from './styles'

import type { WithFilterProps } from '../../../types'

/** 功能块 */
function HomeRenderTabs({ filter }: WithFilterProps) {
  const { value, handleSet } = useAsyncSetSetting('homeRenderTabs')
  const passProps = {
    filter,
    handleSet
  }

  const styles = memoStyles()

  return (
    <ItemSettingBlock
      icon={<IconGrid />}
      title={TEXTS.blocks.setting}
      information='点击切换是否显示，切换后需要重新启动才能生效'
      filter={filter}
    >
      <Flex style={styles.tabs}>
        {(['discovery', 'timeline', 'home', 'rakuen', 'user'] as const).map(item => (
          <Item
            key={item}
            {...passProps}
            {...ITEMS[item]}
            show={value.includes(ITEMS[item].label)}
          />
        ))}
        {systemStore.setting.tinygrail && (
          <>
            <View style={styles.split} />
            <Item
              {...passProps}
              {...ITEMS.tinygrail}
              show={value.includes(ITEMS.tinygrail.label)}
            />
          </>
        )}
      </Flex>
      <Heatmap id='设置.切换' title='首页功能块' />
    </ItemSettingBlock>
  )
}

export default observer(HomeRenderTabs)
