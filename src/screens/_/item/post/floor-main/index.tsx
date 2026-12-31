/*
 * @Author: czy0729
 * @Date: 2024-01-23 18:48:43
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-20 05:34:15
 */
import { useMemo } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { systemStore } from '@stores'
import { stl } from '@utils'
import { IMAGES_MAX_WIDTH } from '../ds'
import { Likes, Name, UserAge } from '../../../base'
import CollapsedHtml from '../collapsed-html'
import FloorText from '../floor-text'
import IconExtra from '../icon-extra'
import UserLabel from '../user-label'
import { memoStyles } from './styles'

import type { Props } from './types'

function FloorMain({
  contentStyle,
  extraStyle,
  topicId,
  erase,
  floor,
  id,
  isAuthor,
  isFriend,
  isNew,
  matchLink,
  msg,
  replySub,
  time,
  translate,
  url,
  userId,
  userName,
  userSign,
  avatar,
  formhash,
  likeType,
  event,
  onJumpTo,
  onLikesLongPress,
  onShowFixedTextare
}: Props) {
  const elRight = useMemo(
    () => <UserLabel isAuthor={isAuthor} isFriend={isFriend} userSign={userSign} />,
    [isAuthor, isFriend, userSign]
  )

  const styles = memoStyles()

  return (
    <Flex.Item style={stl(styles.content, contentStyle)}>
      <Flex align='start'>
        <Flex.Item>
          <Flex>
            <View style={systemStore.setting.userAge && styles.name}>
              <Name
                userId={userId}
                size={userName.length > 10 ? 12 : 14}
                lineHeight={14}
                bold
                right={elRight}
              >
                {userName}
              </Name>
            </View>
            {systemStore.setting.userAge && (
              <Flex.Item>
                <UserAge style={styles.userAge} value={userId} avatar={avatar} />
              </Flex.Item>
            )}
          </Flex>
        </Flex.Item>
        <IconExtra
          style={extraStyle}
          topicId={topicId}
          id={id}
          floor={floor}
          formhash={formhash}
          likeType={likeType}
          msg={msg}
          replySub={replySub}
          erase={erase}
          userId={userId}
          userName={userName}
          onJumpTo={onJumpTo}
          onShowFixedTextare={onShowFixedTextare}
        />
      </Flex>
      <FloorText time={time} floor={floor} isNew={isNew} />
      <View style={styles.html}>
        <CollapsedHtml
          id={id}
          msg={msg}
          url={url}
          imagesMaxWidth={IMAGES_MAX_WIDTH}
          matchLink={matchLink}
          splitLength={14}
          event={event}
        />
        <Likes
          style={styles.likes}
          topicId={topicId}
          id={id}
          formhash={formhash}
          likeType={likeType}
          onLongPress={onLikesLongPress}
        />
      </View>
      {!!translate && (
        <Text style={styles.translate} size={11} lineHeight={13}>
          {translate.trim()}
        </Text>
      )}
    </Flex.Item>
  )
}

export default observer(FloorMain)
