/*
 * @Author: czy0729
 * @Date: 2023-04-05 05:38:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 */
import { useState } from 'react'
import { Flex, StorybookList, StorybookPage } from '@components'
import useStableFn from '@utils/hooks/useStableFn'
import {
  TEXT_MENU_GRID,
  TEXT_MENU_LIST,
  TEXT_MENU_LIST_FOOTER_REFRESH,
  TEXT_MENU_LIST_PAGINATION
} from '@constants'
import { ItemSettingBlock as Component } from './index'
import { list } from './index.mock'

import type { ItemSettingBlockProps as Props } from './index'

export default {
  title: 'item/ItemSettingBlock',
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

export function Choices() {
  const [category, setCategory] = useState(0)
  const handleReset = useStableFn(() => setCategory(0))
  const [pagination, setPagination] = useState(true)
  const [grid, setGrid] = useState(false)
  const handlePages = useStableFn(() => setPagination(true))
  const handleContinuous = useStableFn(() => setPagination(false))
  const handleList = useStableFn(() => setGrid(false))
  const handleGrid = useStableFn(() => setGrid(true))

  return (
    <StorybookPage>
      <Component.Section title='筛选条件' onReset={category ? handleReset : undefined}>
        <Component.Filters
          sub
          title='分类'
          labels={['全部', 'TV', '剧场版', 'OVA', 'WEB']}
          selected={category}
          onSelect={setCategory}
        />
      </Component.Section>
      <Component title='加载方式'>
        <Component.Item
          preview='pagination'
          title={TEXT_MENU_LIST_PAGINATION}
          active={pagination}
          onPress={handlePages}
        />
        <Component.Item
          preview='continuous'
          title={TEXT_MENU_LIST_FOOTER_REFRESH}
          active={!pagination}
          onPress={handleContinuous}
        />
      </Component>
      <Component title='条目布局'>
        <Component.Item preview='list' title={TEXT_MENU_LIST} active={!grid} onPress={handleList} />
        <Component.Item preview='grid' title={TEXT_MENU_GRID} active={grid} onPress={handleGrid} />
      </Component>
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
