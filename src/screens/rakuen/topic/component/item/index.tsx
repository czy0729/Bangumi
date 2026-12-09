/*
 * @Author: czy0729
 * @Date: 2023-12-21 15:17:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 00:00:00
 */
import { observer } from 'mobx-react'
import { ItemPost } from '@_'
import { _ } from '@stores'

import type { Props } from './types'

function Item({ item, index, event, postId, authorId, onShowFixedTextarea }: Props) {
  return (
    <ItemPost
      {...item}
      index={index}
      inViewY={Math.floor(_.window.height * 0.8)}
      postId={postId}
      authorId={authorId}
      matchLink
      event={event}
      showFixedTextarea={onShowFixedTextarea}
    />
  )
}

export default observer(Item)
