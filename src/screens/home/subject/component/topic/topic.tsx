/*
 * @Author: czy0729
 * @Date: 2019-03-26 05:09:58
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-04-03 22:41:18
 */
import { useMemo } from 'react'
import { View } from 'react-native'
import { Expand, Heatmap } from '@components'
import { InView, ItemArticle, PreventTouchPlaceholder } from '@_'
import { _, rakuenStore } from '@stores'
import { getIsBlockedUser, stl } from '@utils'
import { memo } from '@utils/decorators'
import { TITLE_TOPIC } from '../../ds'
import BlockTitle from '../block-title'
import IconTopic from '../icon/topic'
import { COMPONENT_MAIN, DEFAULT_PROPS } from './ds'

const Topic = memo(
  ({ navigation, styles, showTopic = true, subjectId = 0, topic }) => {
    const list = topic.filter(item => {
      const { nickname, username } = item.user
      return !getIsBlockedUser(
        rakuenStore.blockUserIds,
        nickname,
        username,
        `Subject|Topic|${subjectId}|${item.id}`
      )
    })

    const elRight = useMemo(() => (showTopic ? <IconTopic /> : null), [showTopic])

    const renderList = (full: boolean) =>
      (full ? list : list.slice(0, 6)).map(item => (
        <ItemArticle
          key={item.id}
          style={styles.item}
          navigation={navigation}
          avatar={item.user.avatar.small}
          title={item.title}
          nickname={item.user.nickname}
          userId={item.user.username}
          timestamp={item.timestamp}
          replies={item.replies}
          url={item.url}
          event={{
            id: '条目.跳转',
            data: { from: '讨论版', subjectId }
          }}
        />
      ))

    return (
      <InView
        keepMounted
        style={stl(
          styles.container,
          list?.length >= 3 && styles.containerFull,
          !showTopic && styles.containerNotShow
        )}
      >
        <BlockTitle
          layoutKey='showTopic'
          style={_.container.wind}
          right={elRight}
          icon={!showTopic && 'md-navigate-next'}
          splitStyles
        >
          {TITLE_TOPIC}
        </BlockTitle>

        {showTopic && !!list.length && (
          <View style={_.mt.sm}>
            {list.length <= 3 ? renderList(true) : <Expand mode='always'>{renderList}</Expand>}
            <Heatmap id='条目.跳转' from='讨论版' />
          </View>
        )}
        <PreventTouchPlaceholder />
      </InView>
    )
  },
  DEFAULT_PROPS,
  COMPONENT_MAIN
)

export default Topic
