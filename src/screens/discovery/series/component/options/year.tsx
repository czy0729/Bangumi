/*
 * @Author: czy0729
 * @Date: 2022-06-05 11:48:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 关联系列年份筛选
 */
import { observer } from 'mobx-react'
import { ItemSettingBlock } from '@_'
import useStableFn from '@utils/hooks/useStableFn'
import { DATA_AIRTIME } from '@constants'

import type { Ctx } from '../../types'

function Year({ $ }: Pick<Ctx, '$'>) {
  const airtime = $.pendingAirtime.get() ?? $.state.airtime
  const selected = airtime || '全部'
  const labels = DATA_AIRTIME.includes(selected) ? DATA_AIRTIME : [...DATA_AIRTIME, selected]
  const handleSelect = useStableFn((index: number) => $.onAirtimeSelect(labels[index]))
  const handleReset = useStableFn(() => $.onAirtimeSelect('全部'))

  return (
    <ItemSettingBlock.Filters
      title='年份'
      labels={labels}
      minChars={3}
      selected={labels.indexOf(selected)}
      onSelect={handleSelect}
      onReset={airtime ? handleReset : undefined}
    />
  )
}

export default observer(Year)
