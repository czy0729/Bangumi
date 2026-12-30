/*
 * @Author: czy0729
 * @Date: 2024-04-23 03:26:06
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:31:27
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Heatmap } from '@components'
import { ItemSettingBlock } from '@_'
import { systemStore } from '@stores'
import { IconRocket } from '../../icons'
import { ITEMS, TEXTS } from '../ds'
import { useAsyncSetSetting } from '../../../hooks'
import Item from './item'
import { memoStyles } from './styles'

import type { WithFilterProps } from '../../../types'

/** 启动页 */
function InitialPage({ filter }: WithFilterProps) {
  const { value, handleSet } = useAsyncSetSetting('initialPage')
  const passProps = {
    filter,
    handleSet
  }

  const styles = memoStyles()

  return (
    <ItemSettingBlock icon={<IconRocket />} title={TEXTS.initialPage.setting} filter={filter}>
      <Flex style={styles.tabs}>
        {(['discovery', 'timeline', 'home', 'rakuen', 'user'] as const).map(item => (
          <Item key={item} {...passProps} {...ITEMS[item]} active={value === ITEMS[item].label} />
        ))}
        {systemStore.setting.tinygrail && (
          <>
            <View style={styles.split} />
            <Item {...passProps} {...ITEMS.tinygrail} active={value === ITEMS.tinygrail.label} />
          </>
        )}
      </Flex>
      <Heatmap id='设置.切换' title='启动页' />
    </ItemSettingBlock>
  )
}

export default observer(InitialPage)
