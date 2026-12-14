/*
 * @Author: czy0729
 * @Date: 2023-02-14 02:14:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-31 00:00:00
 *
 * 时间胶囊条目容器: 屏蔽判断与事件组装
 */
import { observer } from 'mobx-react'
import { ItemTimeline, SectionHeader } from '@_'
import { getDisplayTime } from '@_/item/timeline/utils'
import { rakuenStore, useStore } from '@stores'
import { getIsBlockedUser } from '@utils'
import { MODEL_TIMELINE_SCOPE } from '@constants'
import ItemHeatmaps from '../item-heatmaps'

import type { Ctx } from '../../types'
import type { Props } from './types'

function Item({ title, item, index }: Props) {
  const { $, navigation } = useStore<Ctx>()

  const { p1 } = item
  const url = p1?.url || ''
  if (url.includes('/user/')) {
    const text = p1?.text || ''
    if (
      getIsBlockedUser(
        rakuenStore.blockUserIds,
        text,
        url.split('/user/')?.[1],
        `Timeline|${index}`
      )
    ) {
      return null
    }
  }

  const { scope } = $.state
  const event = {
    id: '时间胶囊.跳转',
    data: {
      scope,
      title
    }
  } as const

  // epoch 随每次解析漂移, 不往下传, 只传派生出的展示文本
  const { epoch, ...restItem } = item
  const displayTime = getDisplayTime(epoch, item.time)

  return (
    <>
      {!!item.date && <SectionHeader>{item.date}</SectionHeader>}
      <ItemTimeline
        navigation={navigation}
        {...restItem}
        displayTime={displayTime}
        full={MODEL_TIMELINE_SCOPE.getLabel(scope) === '自己'}
        index={index}
        event={event}
        onDelete={$.doDelete}
        onHidden={$.onHidden}
      />
      {index === 1 && <ItemHeatmaps />}
    </>
  )
}

export default observer(Item)
