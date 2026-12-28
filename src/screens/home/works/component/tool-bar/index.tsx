/*
 * @Author: czy0729
 * @Date: 2020-04-25 14:54:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 23:00:00
 *
 * 人物作品排序、职位筛选与设置入口
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, ToolBar as ToolBarComp } from '@components'
import { _, useStore } from '@stores'
import useStableFn from '@utils/hooks/useStableFn'
import { MODEL_MONO_WORKS_ORDERBY, MONO_WORKS_ORDERBY } from '@constants'
import More from './more'
import { styles } from './styles'

import type { MonoFiltersItem } from '@stores/subject/types'
import type { MonoWorksOrderbyCn } from '@types'
import type { Ctx } from '../../types'

const DATA = MONO_WORKS_ORDERBY.map(item => item.label)

const Filter = observer(function Filter({ title, data }: MonoFiltersItem) {
  const { $ } = useStore<Ctx>()
  const selected = data.find(item => item.value === $.state.position)?.title || '全部'
  const handleSelect = useStableFn((label: string) => $.onFilterSelect(label, data))

  return (
    <ToolBarComp.Popover
      itemStyle={styles.item}
      data={data.map(item => item.title)}
      value={selected}
      text={selected === '全部' ? title : selected}
      type={selected === '全部' ? undefined : 'desc'}
      heatmap='作品.职位选择'
      onSelect={handleSelect}
    />
  )
})

function ToolBar() {
  const { $ } = useStore<Ctx>()
  const order = MODEL_MONO_WORKS_ORDERBY.getLabel<MonoWorksOrderbyCn>($.state.order)

  return (
    <ToolBarComp>
      <View style={styles.action} />
      <Flex style={styles.filters} justify='center' wrap='wrap'>
        <ToolBarComp.Popover
          itemStyle={styles.item}
          data={DATA}
          value={order}
          icon='md-sort'
          iconColor={_.colorDesc}
          text={order}
          type='desc'
          heatmap='作品.排序选择'
          onSelect={$.onOrderSelect}
        />
        {$.monoWorks.filters.map(item => (
          <Filter key={item.title} {...item} />
        ))}
      </Flex>
      <More />
    </ToolBarComp>
  )
}

export default observer(ToolBar)
