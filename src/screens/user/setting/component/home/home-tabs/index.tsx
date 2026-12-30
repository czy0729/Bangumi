/*
 * @Author: czy0729
 * @Date: 2024-07-10 10:54:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:31:27
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { ItemSettingBlock } from '@_'
import { t } from '@utils/fetch'
import { IconPanelTop } from '../../icons'
import { useAsyncSetSetting, useAsyncSwitchSetting } from '../../../hooks'
import Item from './item'
import { ITEMS, TEXTS } from './ds'
import { memoStyles } from './styles'

import type { HomeTabs as HomeTabsType } from '@stores/system/types'
import type { WithFilterProps } from '../../../types'

/** 首页进度 Tabs 范围 */
function HomeTabs({ filter }: WithFilterProps) {
  const { value: homeTabs, handleSet } = useAsyncSetSetting('homeTabs')
  const { value: showGame, handleSwitch } = useAsyncSwitchSetting('showGame')

  const styles = memoStyles()

  return (
    <ItemSettingBlock
      icon={<IconPanelTop />}
      title={TEXTS.blocks.setting}
      information='点击切换是否显示，切换后需要重新启动才能生效'
      filter={filter}
    >
      <Flex style={styles.tabs}>
        {ITEMS.map(item => (
          <Item
            key={item.key}
            label={item.label}
            value={item.key}
            show={homeTabs.includes(item.key)}
            filter={filter}
            onPress={(value: HomeTabsType[number]) => {
              if (homeTabs.includes(value)) {
                handleSet(homeTabs.filter(item => item !== value))
                return
              }

              const next: HomeTabsType = []
              const map = {
                all: 0,
                anime: 1,
                book: 2,
                real: 3
              } as const
              homeTabs.forEach(item => {
                next[map[item]] = item
              })
              next[map[value]] = value

              const nextHomeTabs = next.filter(item => !!item)
              handleSet(nextHomeTabs)

              t('设置.切换', {
                title: '进度选项卡',
                length: nextHomeTabs.length
              })
            }}
          />
        ))}
        <View style={styles.split} />
        <Item
          label='游戏'
          value='game'
          show={showGame}
          filter={filter}
          onPress={() => {
            handleSwitch()

            t('设置.切换', {
              title: '显示游戏',
              checked: !showGame
            })
          }}
        />
      </Flex>
    </ItemSettingBlock>
  )
}

export default observer(HomeTabs)
