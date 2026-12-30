/*
 * @Author: czy0729
 * @Date: 2024-07-30 19:11:28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 目录关键字筛选
 */
import { observer } from 'mobx-react'
import { Divider } from '@components'
import { ItemSettingBlock } from '@_'
import useStableFn from '@utils/hooks/useStableFn'
import { FILTER_KEY_DS } from '../../ds'

import type { Ctx } from '../../types'

const LABELS: readonly string[] = FILTER_KEY_DS.map(([label]) => label)
const COUNTS = FILTER_KEY_DS.map(([, count]) => count)

function FilterKey({ $ }: Pick<Ctx, '$'>) {
  const current = $.state.filterKey
  const keyword = $.pendingKeyword.get() ?? current
  const custom = !LABELS.includes(current)
  const labels = custom ? [LABELS[0], current, ...LABELS.slice(1)] : LABELS
  const counts = custom ? [COUNTS[0], undefined, ...COUNTS.slice(1)] : COUNTS
  const handleSelect = useStableFn((index: number) => $.setKeyword(labels[index]))
  const handleReset = useStableFn(() => $.setKeyword(LABELS[0]))

  return (
    <>
      <ItemSettingBlock.Filters
        title='关键字'
        labels={labels}
        counts={counts}
        selected={labels.indexOf(keyword)}
        pinned={labels.indexOf(current)}
        onSelect={handleSelect}
        onReset={keyword === LABELS[0] ? undefined : handleReset}
      />
      <Divider />
    </>
  )
}

export default observer(FilterKey)
