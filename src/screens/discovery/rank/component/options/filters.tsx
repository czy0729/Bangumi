/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 排行榜分组筛选标签
 */
import { observer } from 'mobx-react'
import { Divider, Heatmap } from '@components'
import { ItemSettingBlock } from '@_'
import { t } from '@utils/fetch'
import useStableFn from '@utils/hooks/useStableFn'
import { hasRankFilters } from '../../store/utils'
import { EVENTS, FILTERS } from './ds'

import type { FilterProps, FiltersProps } from './types'

const Filter = observer(function Filter({ $, row, value }: FilterProps) {
  const { key, title, labels, values, minChars } = row
  const selected = values.findIndex(item => item === value)
  const handleSelect = useStableFn((index: number) => {
    if (index === selected) return
    $.setOptions({ [key]: values[index] })
    t(EVENTS[key], { [key]: labels[index] })
  })

  return (
    <ItemSettingBlock.Filters
      sub
      title={title}
      labels={labels}
      minChars={minChars}
      selected={selected}
      onSelect={handleSelect}
    >
      <Heatmap id={EVENTS[key]} />
    </ItemSettingBlock.Filters>
  )
})

function Filters({ $, pending }: FiltersProps) {
  const rows = FILTERS[$.state.type]
  if (!rows?.length) return null

  return (
    <>
      <ItemSettingBlock.Section
        title='筛选条件'
        onReset={hasRankFilters($.state, pending) ? $.onClearFilters : undefined}
      >
        {rows.map(row => (
          <Filter key={row.key} $={$} row={row} value={pending?.[row.key] ?? $.state[row.key]} />
        ))}
      </ItemSettingBlock.Section>
      <Divider />
    </>
  )
}

export default observer(Filters)
