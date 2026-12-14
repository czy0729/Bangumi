/*
 * @Author: czy0729
 * @Date: 2022-06-17 12:19:32
 * @Last Modified by: imagebuilder1837
 * @Last Modified time: 2026-05-22 11:18:48
 *
 * 条目列表项主体: 封面 + 标题/原名 + 底部信息 + 评论/贴贴
 */
import { useCallback, useMemo } from 'react'
import { View } from 'react-native'
import { Component, Flex, Touchable } from '@components'
import { getCoverSrc } from '@components/cover/utils'
import { _ } from '@stores'
import { getSubjectId } from '@utils'
import { memo } from '@utils/decorators'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { EVENT, FROZEN_FN, IMG_WIDTH } from '@constants'
import { Comments, InView, PreventTouchPlaceholder } from '../../base'
import { IconTouchable } from '../../icon'
import Bottom from './bottom'
import Container from './container'
import Content from './content'
import Cover from './cover'
import Likes from './likes'
import Manage from './manage'
import Tip from './tip'
import Title from './title'
import { COMPONENT_MAIN, DEFAULT_PROPS, ITEM_COLLECTIONS_HEIGHT } from './ds'

import type { ViewStyle } from '@types'
import type { ItemProps } from './types'

const Item = memo(
  ({
    navigation,
    styles,
    index = 0,
    inViewY = 0,
    id = 0,
    name = '',
    nameCn = '',
    tip = '',
    rank = '',
    score = '',
    total = '',
    simpleStars = false,
    tags = '',
    comments = '',
    time = '',
    collection = '',
    cover = '',
    type,
    modify = '',
    numberOfLines = 2,
    hideScore = false,
    relatedId = 0,
    isCatalog = false,
    isEditable = false,
    event = EVENT,
    filter = '',
    showManage = false,
    showLikesCreate = false,
    touchPosition = 'outer',
    commentsFull = false,
    commentsLines,
    active = false,
    onEdit = FROZEN_FN
  }: ItemProps) => {
    const {
      subjectId,
      hasComment
      // isOuterTouch
    } = useMemo(
      () => ({
        subjectId: getSubjectId(id),
        hasComment: !!comments && comments !== 'undefined',
        isOuterTouch: touchPosition === 'outer'
      }),
      [id, comments, touchPosition]
    )

    const handleNavigate = useCallback(() => {
      navigation.push('Subject', {
        subjectId: id,
        _jp: name,
        _cn: nameCn,
        _image: getCoverSrc(cover, IMG_WIDTH * 1.1),
        _type: type
      })

      t(event.id, {
        to: 'Subject',
        subjectId: id,
        type: 'list',
        ...event.data
      })
    }, [navigation, id, name, nameCn, cover, type, event])

    const handleEdit = useStableFn(() => {
      onEdit(modify)
    })

    const titleLines = useMemo(
      () => (name && nameCn && name !== nameCn && comments ? 1 : 2),
      [name, nameCn, comments]
    )

    const renderCommentsAndLikes = (customStyle?: ViewStyle) => (
      <>
        {hasComment && (
          <Comments
            key={String(commentsLines)}
            style={customStyle}
            value={comments}
            numberOfLines={commentsLines}
          />
        )}
        <Likes relatedId={relatedId} subjectId={id} showCreate={showLikesCreate} />
      </>
    )

    return (
      <Component style={styles.item} id='item-collections' data-key={id}>
        <Container active={active}>
          <Flex style={styles.wrap} align='start'>
            <Cover
              index={index}
              subjectId={subjectId}
              cover={cover}
              y={InView.y(index - 1, ITEM_COLLECTIONS_HEIGHT, inViewY)}
              type={type}
              onPress={handleNavigate}
            />

            <Flex.Item style={styles.body}>
              <Content comments={comments} isCatalog={isCatalog} isEditable={isEditable}>
                <Touchable onPress={handleNavigate}>
                  <Flex style={_.container.block} align='start'>
                    <Flex.Item>
                      <Title
                        name={name}
                        nameCn={nameCn}
                        filter={filter}
                        numberOfLines={titleLines}
                      />
                    </Flex.Item>

                    {showManage && (
                      <Manage
                        subjectId={subjectId}
                        name={name}
                        nameCn={nameCn}
                        collection={collection}
                        typeCn={type}
                      />
                    )}
                  </Flex>

                  {!!tip && (
                    <Tip
                      style={!isEditable && _.mt.xs}
                      name={name}
                      nameCn={nameCn}
                      numberOfLines={numberOfLines}
                      value={tip}
                    />
                  )}
                </Touchable>

                <Flex>
                  <Flex.Item>
                    <Bottom
                      id={id}
                      score={score}
                      rank={rank}
                      total={total}
                      simpleStars={simpleStars}
                      time={time}
                      tags={tags}
                      hideScore={hideScore}
                      hasComment={hasComment}
                    />
                  </Flex.Item>

                  {isEditable && (
                    <IconTouchable
                      style={styles.edit}
                      name='md-edit'
                      size={17}
                      onPress={handleEdit}
                    />
                  )}
                </Flex>
              </Content>

              {!commentsFull && renderCommentsAndLikes()}
            </Flex.Item>
          </Flex>
        </Container>

        {commentsFull && (
          <View style={styles.comments}>{renderCommentsAndLikes(styles.commentsFull)}</View>
        )}

        <PreventTouchPlaceholder />
      </Component>
    )
  },
  DEFAULT_PROPS,
  COMPONENT_MAIN
)

export default Item
