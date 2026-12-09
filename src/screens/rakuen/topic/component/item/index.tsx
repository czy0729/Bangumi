/*
 * @Author: czy0729
 * @Date: 2023-12-21 15:17:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:00:00
 */
import { useMemo } from 'react'
import { observer } from 'mobx-react'
import { ItemPost } from '@_'
import { _, useStore } from '@stores'

import type { Ctx } from '../../types'
import type { Props } from './types'

function Item({ item, index, onShowFixedTextarea }: Props) {
  const { $ } = useStore<Ctx>()

  const { topicId } = $
  const event = useMemo(
    () =>
      ({
        id: '帖子.跳转',
        data: { topicId }
      } as const),
    [topicId]
  )

  return (
    <ItemPost
      {...item}
      index={index}
      inViewY={Math.floor(_.window.height * 0.8)}
      postId={$.postId}
      authorId={$.topic.userId}
      matchLink
      event={event}
      showFixedTextarea={onShowFixedTextarea}
    />
  )
}

export default observer(Item)
