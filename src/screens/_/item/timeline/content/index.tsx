/*
 * @Author: czy0729
 * @Date: 2026-12-14 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:00:00
 *
 * 条目主内容列: 文案 / 吐槽 / 图片 / 贴贴
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { uiStore } from '@stores'
import { InView, Likes } from '../../../base'
import Desc from '../desc'
import Images from '../images'
import P from '../p'
import { getLikesProps } from './utils'

import type { Props } from './types'

function Content({
  style,
  children,
  likesStyle,
  rightMaskStyle,
  navigation,
  image,
  p1,
  p2,
  p3,
  p4,
  subject,
  subjectId,
  comment,
  reply,
  like,
  userId,
  avatarSrc,
  type,
  formhash,
  index,
  y,
  event,
  onNavigate
}: Props) {
  return (
    <>
      <Flex align='start'>
        <Flex.Item>
          <View style={style}>
            <P
              image={image}
              p1Text={p1.text}
              p1Url={p1.url}
              p2Text={p2.text}
              p3Text={p3.text}
              p3Url={p3.url}
              p4Text={p4.text}
              userId={userId}
              avatarSrc={avatarSrc}
              onNavigate={onNavigate}
            />
            <Desc
              navigation={navigation}
              subject={subject}
              subjectId={subjectId}
              image={image}
              comment={comment}
              replyContent={reply.content}
              replyCount={reply.count}
              event={event}
            />
          </View>
          {image.length > 1 && (
            <InView key={index} y={y}>
              <Images
                type={type}
                image={image}
                p3Text={p3.text}
                p3Url={p3.url}
                onNavigate={onNavigate}
              />
            </InView>
          )}
        </Flex.Item>
        {children}
      </Flex>
      <Likes
        {...getLikesProps(like, formhash)}
        style={likesStyle}
        rightMaskStyle={rightMaskStyle}
        onLongPress={uiStore.showLikesUsers}
      />
    </>
  )
}

export default observer(Content)
