/*
 * @Author: czy0729
 * @Date: 2019-05-08 17:13:08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 00:00:00
 *
 * 时间胶囊条目: 屏蔽判断、事件组装与布局编排
 */
import { useCallback } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Component, Flex, flexStyle } from '@components'
import { getCoverSrc } from '@components/cover/utils'
import { _, timelineStore, userStore } from '@stores'
import { appNavigate, confirmDanger, getTimestamp, matchUserId, stl, x18 } from '@utils'
import { useStableFn } from '@utils/hooks'
import { EVENT, FROZEN_ARRAY, FROZEN_FN, HOST, IMG_HEIGHT_SM, IMG_WIDTH_SM } from '@constants'
import { InView } from '../../base'
import Avatar from './avatar'
import Content from './content'
import CoverItem from './cover'
import Footer from './footer'
import Menu from './menu'
import { getSubjectType } from './utils'
import {
  AVATAR_COVER_WIDTH,
  EMPTY_AVATAR,
  EMPTY_LIKE,
  EMPTY_P1,
  EMPTY_P2,
  EMPTY_P3,
  EMPTY_P4,
  EMPTY_REPLY,
  ITEM_TIMELINE_HEIGHT
} from './ds'
import { memoStyles } from './styles'

export { ITEM_TIMELINE_HEIGHT } from './ds'

import type { Props as ItemTimelineProps } from './types'
export type { ItemTimelineProps }

export const ItemTimeline = observer(
  ({
    navigation,
    style,
    full = false,
    avatar = EMPTY_AVATAR,
    p1 = EMPTY_P1,
    p2 = EMPTY_P2,
    p3 = EMPTY_P3,
    p4 = EMPTY_P4,
    image = FROZEN_ARRAY as unknown as string[],
    comment = '',
    reply = EMPTY_REPLY,
    like = EMPTY_LIKE,
    displayTime,
    time = '',
    star = '',
    subject = '',
    subjectId = 0,
    clearHref = '',
    index = 0,
    event = EVENT,
    onDelete = FROZEN_FN,
    onHidden = FROZEN_FN
  }: ItemTimelineProps) => {
    const { src: avatarSrc } = avatar
    const userId = matchUserId(String(avatar?.url || p1?.url).replace(HOST, ''))

    const handleNavigate = useStableFn((url: string, passParams?: object) => {
      appNavigate(url, navigation, passParams, event)
    })
    const handleSelect = useCallback(
      (title: string) => {
        onHidden(title, userId)
      },
      [onHidden, userId]
    )
    const handleClear = useCallback(() => {
      confirmDanger('确定删除？', () => {
        onDelete(clearHref)
      })
    }, [clearHref, onDelete])
    const handleReplyPress = useStableFn(() => {
      handleNavigate(reply.url)
    })
    const handleCoverPress = useStableFn(() => {
      handleNavigate(!!p3.url.length && p3.url[0], {
        _jp: !!p3.text.length && p3.text[0],
        _name: !!p3.text.length && p3.text[0],
        _image: String(!!p3.url.length && p3.url[0]).includes('subject')
          ? getCoverSrc(!!image.length && image[0], IMG_WIDTH_SM)
          : !!image.length && image[0],
        _type: getSubjectType(p2.text, p4.text)
      })
    })

    if (userId in timelineStore.hidden) {
      if (getTimestamp() < timelineStore.hidden[userId]) return null
    }

    const styles = memoStyles()
    const type = getSubjectType(p2.text, p4.text)
    const _image = !!image.length && image[0]
    const rightCoverIsAvatar = !String(!!p3.url.length && p3.url[0]).includes('subject')
    const rightCoverIsMusic = !rightCoverIsAvatar && type === '音乐'
    const showImages = image.length >= 3
    const menuStyle = stl(flexStyle({ justify: 'center' }), styles.touch, styles.extra)
    const y = InView.y(index, ITEM_TIMELINE_HEIGHT)

    return (
      <Component id='item-timeline' data-key={`${p1?.url}|${time}`}>
        <Flex style={style} align='start'>
          {full ? (
            <View style={_.mr.md} />
          ) : (
            <InView key={index} style={styles.inView} y={y}>
              <Avatar
                navigation={navigation}
                p1Text={p1.text}
                userId={userId}
                avatarSrc={avatarSrc}
                event={event}
              />
            </InView>
          )}

          <Flex.Item style={stl(showImages ? styles.noPR : styles.content, _.ml.sm)}>
            <Flex align='start'>
              <Flex.Item>
                <Content
                  style={showImages && styles.hasPR}
                  likesStyle={styles.likes}
                  rightMaskStyle={styles.rightMask}
                  navigation={navigation}
                  image={image}
                  p1={p1}
                  p2={p2}
                  p3={p3}
                  p4={p4}
                  subject={subject}
                  subjectId={subjectId}
                  comment={comment}
                  reply={reply}
                  like={like}
                  userId={userId}
                  avatarSrc={avatarSrc}
                  type={type}
                  formhash={userStore.formhash || ''}
                  index={index}
                  y={y}
                  event={event}
                  onNavigate={handleNavigate}
                />

                <Footer
                  style={stl(
                    image.length === 1 && !(comment || reply.count) ? _.mt.lg : _.mt.md,
                    _.mb.xxs,
                    styles.footer
                  )}
                  displayTime={displayTime}
                  star={star}
                  replyCount={reply.count}
                  onPress={handleReplyPress}
                />
              </Flex.Item>

              <Flex align='start'>
                {image.length === 1 && (
                  <InView key={index} y={y}>
                    <CoverItem
                      style={styles.cover}
                      src={String(_image)}
                      size={
                        rightCoverIsAvatar
                          ? AVATAR_COVER_WIDTH
                          : rightCoverIsMusic
                          ? IMG_WIDTH_SM * 1.12
                          : IMG_WIDTH_SM
                      }
                      height={rightCoverIsAvatar ? AVATAR_COVER_WIDTH : IMG_HEIGHT_SM}
                      type={type}
                      cdn={!x18(subjectId, (!!p3.text.length && p3.text[0]) || '')}
                      onPress={handleCoverPress}
                    />
                  </InView>
                )}

                <Menu
                  wrapperStyle={styles.menu}
                  style={menuStyle}
                  clearHref={clearHref}
                  onClear={handleClear}
                  onSelect={handleSelect}
                />
              </Flex>
            </Flex>
          </Flex.Item>
        </Flex>
      </Component>
    )
  }
)

export default ItemTimeline
