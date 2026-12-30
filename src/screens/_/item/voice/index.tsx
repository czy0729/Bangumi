/*
 * @Author: czy0729
 * @Date: 2020-04-28 12:02:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:37:36
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Component, Cover, Expand, Flex, Image, Squircle, Text, Touchable } from '@components'
import { getCoverSrc } from '@components/cover/utils'
import { _, collectionStore } from '@stores'
import { cnjp, getMonoCoverSmall, x18 } from '@utils'
import { t } from '@utils/fetch'
import { useStableFn } from '@utils/hooks'
import { EVENT, IMG_INFO_ONLY } from '@constants'
import { InView, Tag } from '../../base'
import {
  AVATAR_SIZE,
  COVER_HEIGHT,
  COVER_WIDTH,
  ITEM_HEIGHT,
  ITEM_HEIGHT_WITH_COLLECTED
} from './ds'
import { memoStyles } from './styles'

import type { Props as ItemVoiceProps } from './types'
import type { SubjectId } from '@types'
export type { ItemVoiceProps }

// 带前缀导出, 避免 @_ 聚合时与其它条目重名
export {
  ITEM_HEIGHT as ITEM_VOICE_HEIGHT,
  ITEM_HEIGHT_WITH_COLLECTED as ITEM_VOICE_HEIGHT_COLLECTED
} from './ds'

export const ItemVoice = observer(
  ({
    style,
    navigation,
    event = EVENT,
    index,
    id,
    name,
    nameCn,
    cover,
    subject = [],
    collected = '全部',
    showMonoId,
    showSubjectId,
    children
  }: ItemVoiceProps) => {
    const styles = memoStyles()

    const cn = cnjp(nameCn, name)
    const jp = cnjp(name, nameCn)
    const y = (collected !== '全部' ? ITEM_HEIGHT_WITH_COLLECTED : ITEM_HEIGHT) * index

    const handlePressMono = useStableFn(() => {
      navigation.push('Mono', {
        monoId: `character/${id}`,
        _name: nameCn,
        _jp: name,
        _image: cover
      })

      t(event.id, {
        ...event.data,
        to: 'Mono',
        monoId: id
      })
    })

    const filtering = collected !== '全部'
    // 收藏筛选依赖整组状态，普通展示按实际渲染条目读取。
    const collectMap = new Map<SubjectId, ReturnType<typeof collectionStore.collect>>()
    if (filtering) {
      subject.forEach(item => collectMap.set(item.id, collectionStore.collect(item.id)))
    }
    const getCollect = (subjectId: SubjectId) =>
      filtering ? collectMap.get(subjectId) : collectionStore.collect(subjectId)

    if (collected === '系列有收藏' && !subject.some(item => collectMap.get(item.id))) return null
    const list =
      collected === '已收藏' || collected === '未收藏'
        ? subject.filter(item => !!collectMap.get(item.id) === (collected === '已收藏'))
        : subject
    if (collected === '已收藏' && !list.length) return null

    // 右侧系列条目
    const renderSubjects = (full: boolean) => (
      <Flex.Item style={_.ml.md} flex={3.4}>
        {(full ? list : list.slice(0, 4)).map((item, currentIndex) => {
          const collect = getCollect(item.id)
          const cn = cnjp(item.nameCn, item.name)
          const jp = cnjp(item.name, item.nameCn)

          return (
            <Touchable
              key={item.id}
              style={currentIndex !== 0 && _.mt.md}
              animate
              onPress={() => {
                navigation.push('Subject', {
                  subjectId: item.id,
                  _jp: jp,
                  _cn: cn,
                  _image: getCoverSrc(item.cover, COVER_WIDTH)
                })

                t(event.id, {
                  ...event.data,
                  to: 'Subject',
                  subjectId: item.id
                })
              }}
            >
              <Flex align='start'>
                <Flex.Item style={_.mr.md}>
                  <Text style={_.mt.xxs} size={12} bold>
                    {cn}
                  </Text>
                  <Text style={_.mt.xs} type='sub' size={10} lineHeight={11} bold>
                    {jp}
                  </Text>
                  <Flex style={_.mt.xs} wrap='wrap'>
                    {!!collect && (
                      <>
                        <Tag style={_.mt.sm} value={collect} />
                        <View style={[styles.split, _.mt.sm]} />
                      </>
                    )}
                    <Tag
                      style={_.mt.sm}
                      type={collected !== '全部' ? 'plain' : undefined}
                      value={item.staff}
                    />
                    <Tag style={[_.mh.sm, _.mt.sm]} type='plain' value={item.tip} />
                    {showSubjectId && <Tag style={_.mt.sm} type='plain' value={`ID: ${item.id}`} />}
                  </Flex>
                </Flex.Item>
                <InView style={styles.inViewCover} y={y}>
                  <Cover
                    size={COVER_WIDTH}
                    height={COVER_HEIGHT}
                    src={item.cover}
                    radius={_.radiusSm}
                    cdn={!x18(item.id, item.nameCn || item.name)}
                  />
                </InView>
              </Flex>
            </Touchable>
          )
        })}
      </Flex.Item>
    )

    const renderContent = (full: boolean) => (
      <>
        <Flex style={styles.wrap} align='start'>
          <Flex.Item flex={1.8}>
            <Touchable animate onPress={handlePressMono}>
              <Flex align='start'>
                <InView style={styles.inViewAvatar} y={y}>
                  <Squircle width={AVATAR_SIZE} height={AVATAR_SIZE} radius={_.radiusSm}>
                    <Image
                      size={AVATAR_SIZE}
                      src={getMonoCoverSmall(cover) || IMG_INFO_ONLY}
                      radius={0}
                    />
                  </Squircle>
                </InView>
                <Flex.Item style={_.ml.sm}>
                  <Text style={_.mt.xxs} size={12} bold>
                    {cn}
                  </Text>
                  {!!jp && jp !== cn && (
                    <Text style={_.mt.xs} type='sub' size={10} lineHeight={11} bold>
                      {jp}
                    </Text>
                  )}
                  {showMonoId && (
                    <Flex style={_.mt.xs}>
                      <Tag type='plain' value={`ID: ${id}`} />
                    </Flex>
                  )}
                </Flex.Item>
              </Flex>
            </Touchable>
          </Flex.Item>

          {renderSubjects(full)}
        </Flex>

        {children}
      </>
    )

    if (list.length >= 4) {
      return (
        <Component id='item-voice' data-key={id} data-type='expand'>
          <Expand style={style} ratio={1.8}>
            {renderContent}
          </Expand>
        </Component>
      )
    }

    return (
      <Component id='item-voice' data-key={id} style={style}>
        {renderContent(true)}
      </Component>
    )
  }
)

export default ItemVoice
