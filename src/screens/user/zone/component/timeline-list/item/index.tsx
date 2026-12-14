/*
 * @Author: czy0729
 * @Date: 2024-01-06 23:31:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-22 06:57:19
 */
import { observer } from 'mobx-react'
import { ItemTimeline } from '@_'
import { getDisplayTime } from '@_/item/timeline/utils'
import { useStore } from '@stores'
import { EVENT } from '../ds'

import type { TimelineItem } from '@stores/timeline/types'
import type { RenderItem } from '@types'
import type { Ctx } from '../../../types'

function Item({ item, index }: RenderItem<TimelineItem>) {
  const { $, navigation } = useStore<Ctx>()

  // epoch 随每次解析漂移, 不往下传, 只传派生出的展示文本
  const { epoch, ...restItem } = item

  return (
    <ItemTimeline
      navigation={navigation}
      index={index}
      event={EVENT}
      {...restItem}
      displayTime={getDisplayTime(epoch, item.time)}
      full
      onDelete={$.doDelete}
    />
  )
}

export default observer(Item)
