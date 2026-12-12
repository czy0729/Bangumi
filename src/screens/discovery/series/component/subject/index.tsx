/*
 * @Author: czy0729
 * @Date: 2022-04-20 13:52:47
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 23:23:00
 *
 * 关联条目行
 */
import { useCallback } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Loading, Text, Touchable } from '@components'
import { getCoverSrc } from '@components/cover/utils'
import { Cover, InView, Manage, Progress, Rank, Stars } from '@_'
import { _, collectionStore, uiStore, useStore } from '@stores'
import { stl, x18 } from '@utils'
import { IMG_HEIGHT_SM, IMG_WIDTH_SM, MODEL_COLLECTION_STATUS } from '@constants'
import { memoStyles } from './styles'

import type { CollectionStatus } from '@types'
import type { Ctx } from '../../types'
import type { Props } from './types'

function Subject({ style, id, small = false, section = 0 }: Props) {
  const { $, navigation } = useStore<Ctx>()

  const styles = memoStyles()
  const subject = $.subject(id)
  const collection = $.collection(id)

  const handleManage = useCallback(() => {
    uiStore.showManageModal(
      {
        subjectId: id,
        title: subject.name,
        // 接口返回的是数字状态, 弹窗内部按英文枚举严格比较
        status: MODEL_COLLECTION_STATUS.getValue<CollectionStatus>(collection?.type) || ''
      },
      '关联系列'
    )
  }, [id, subject.name, collection?.type])

  if (subject._loaded === 0) {
    return (
      <Flex style={styles.loading} justify='center'>
        <Loading.Raw />
      </Flex>
    )
  }

  const eps = []
  if (collection?.ep) {
    eps.push(`看到 ${collection.ep} `)
  } else if (collection) {
    eps.push('看到 0')
  }
  if (subject?.eps) eps.push(` ${subject?.eps} 话`)
  if (subject?.total_episodes && subject?.total_episodes !== subject?.eps) {
    eps.push(`共 ${subject?.total_episodes} 章节`)
  }

  const platform = subject.platform && subject.platform !== 'TV' && subject.platform
  if (platform) eps.push(platform)

  const bottom = [
    !!subject.total && `(${subject.total})`,
    String(subject.date).slice(0, 7) || '未放送'
  ].filter(item => !!item)

  const { length } = subject.name
  const size = length > 24 ? 11 : length > 16 ? 12 : length > 8 ? 13 : 14
  const width = small ? Math.floor(IMG_WIDTH_SM * 0.88) : IMG_WIDTH_SM
  const height = small ? Math.floor(IMG_HEIGHT_SM * 0.88) : IMG_HEIGHT_SM

  const manageCollection =
    collectionStore.collect(id) || MODEL_COLLECTION_STATUS.getLabel(collection?.type) || ''
  const elText = (
    <Text style={_.mt.xs} size={11} lineHeight={1} bold numberOfLines={1} shadow>
      {eps.join(' / ')}
    </Text>
  )

  return (
    <Touchable
      animate
      onPress={() => {
        navigation.push('Subject', {
          subjectId: subject.id,
          _cn: subject.name,
          _image: getCoverSrc(subject.image, width)
        })
      }}
    >
      <Flex style={stl(styles.item, style)} align='start'>
        <InView
          style={{
            width
          }}
          y={section < 4 ? height : _.window.height * 2}
        >
          <Cover
            src={subject.image}
            width={width}
            height={height}
            radius={_.radiusSm}
            cdn={!x18(id)}
          />
        </InView>
        <Flex.Item>
          <Flex
            style={small ? styles.bodySm : styles.body}
            direction='column'
            justify='between'
            align='start'
          >
            <Text style={_.mr.sm} size={size} bold numberOfLines={2}>
              {subject.name}
            </Text>
            <View style={_.container.block}>
              {manageCollection ? (
                <Progress current={collection?.ep || 0} total={subject?.eps || 0}>
                  {elText}
                </Progress>
              ) : (
                elText
              )}
            </View>
            <Flex style={_.mt.sm}>
              <Rank style={_.mr.xs} value={subject.rank} />
              <Stars style={_.mr.xs} value={subject.score} simple />
              <Text size={11} type='sub'>
                {bottom.join(' · ')}
              </Text>
            </Flex>
          </Flex>
        </Flex.Item>
        <Manage
          style={styles.manage}
          subjectId={id}
          collection={manageCollection}
          onPress={handleManage}
        />
      </Flex>
    </Touchable>
  )
}

export default observer(Subject)
