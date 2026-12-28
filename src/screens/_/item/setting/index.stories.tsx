/*
 * @Author: czy0729
 * @Date: 2023-04-05 01:44:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-20 06:06:28
 */
import { useState } from 'react'
import { View } from 'react-native'
import { Flex, Iconfont, StorybookList, StorybookPage, Switch } from '@components'
import useStableFn from '@utils/hooks/useStableFn'
import { ItemSetting as Component } from './index'
import { list } from './index.mock'

import type { ItemSettingProps as Props } from './index'

export default {
  title: 'item/ItemSetting',
  component: Component
}

export const Item = (args: Props) => (
  <StorybookPage>
    <Flex.Item>
      <Component {...args} />
    </Flex.Item>
  </StorybookPage>
)

Item.args = list[0]

export function NarrowSwitchRow() {
  const [collapsed, setCollapsed] = useState(true)
  const [showHelp, setShowHelp] = useState(false)
  const handleChange = useStableFn((next: boolean) => setCollapsed(!next))
  const handleHelp = useStableFn(() => setShowHelp(value => !value))
  const title = '简介、详情展开方式'

  return (
    <StorybookPage>
      <View style={{ width: 240 }}>
        <Component
          switchRow
          icon={<Iconfont name='md-notes' size={20} />}
          hd={title}
          filter='详情'
          information='启用后自动展开较长的简介和详情。查看说明不会改变开关值。'
          onInfoPress={handleHelp}
          ft={<Switch accessibilityLabel={title} checked={!collapsed} onChange={handleChange} />}
          switchStatus={showHelp ? '关闭后需手动展开。' : undefined}
        />
      </View>
    </StorybookPage>
  )
}

export const List = () => (
  <StorybookPage>
    <StorybookList space>
      {list.map((item, index) => (
        <Component key={index} {...item} />
      ))}
    </StorybookList>
  </StorybookPage>
)
