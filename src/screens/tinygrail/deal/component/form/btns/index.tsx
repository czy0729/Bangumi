/*
 * @Author: czy0729
 * @Date: 2019-09-11 17:17:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { observer } from 'mobx-react'
import { _, useStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { GrailSegment } from '@tinygrail/ui'
import { COMPACT_HEIGHT } from '../../../ds'

import type { Ctx } from '../../../types'

const OPTIONS = ['买入', '卖出'] as const

/** 买卖切换按钮 */
function Btns() {
  const { $ } = useStore<Ctx>()
  const handleChange = useStableFn((label: string) =>
    $.toggleType(label === '买入' ? 'bid' : 'ask')
  )

  return (
    <GrailSegment
      size={_.window.height < COMPACT_HEIGHT ? 'mini' : 'default'}
      options={OPTIONS}
      activeColor={$.isBid ? _.colorBid : _.colorAsk}
      value={$.isBid ? '买入' : '卖出'}
      onChange={handleChange}
    />
  )
}

export default observer(Btns)
