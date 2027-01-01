/*
 * @Author: czy0729
 * @Date: 2022-07-08 07:35:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-21 10:21:46
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { InView, ITEM_COMMENT_HEIGHT, ItemComment } from '@_'
import { systemStore, useStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { POPOVER_DATA } from './ds'
import { styles } from './styles'

import type { ItemCommentOnSelect } from '@_/item/comment/types'
import type { Ctx } from '../../types'
import type { Props } from './types'

function Item({
  index,
  id,
  time,
  avatar,
  userId,
  userName,
  star,
  comment,
  relatedId,
  action,
  mainId,
  mainName,
  headerHeight
}: Props) {
  const { $, navigation } = useStore<Ctx>()

  const handleSelect = useStableFn<Parameters<ItemCommentOnSelect>, void>(
    (title, userData, comment, relatedId, anchor) => {
      $.onTrackUsersCollection(title, userData, comment, relatedId, navigation, anchor)
    }
  )

  if (headerHeight == null) return <View style={styles.item} />

  return (
    <InView key={id} style={styles.item} y={InView.y(index, ITEM_COMMENT_HEIGHT, headerHeight)}>
      <ItemComment
        time={time}
        avatar={avatar}
        userId={userId}
        userName={userName}
        star={systemStore.setting.hideScore ? undefined : star}
        comment={comment}
        subjectId={$.subjectId}
        relatedId={relatedId}
        action={action}
        mainId={mainId}
        mainName={mainName}
        popoverData={POPOVER_DATA[$.type]}
        event={$.itemEvent}
        onSelect={handleSelect}
      />
    </InView>
  )
}

export default observer(Item)
