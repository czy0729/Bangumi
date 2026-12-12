/*
 * @Author: czy0729
 * @Date: 2022-04-20 13:52:47
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 23:27:43
 *
 * 列表条目
 */
import { useCallback } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { getCoverSrc } from '@components/cover/utils'
import { Cover, InView, Manage, Rank, Rate, Stars } from '@_'
import { _, collectionStore, systemStore, uiStore, useStore } from '@stores'
import { alert, getAction, x18 } from '@utils'
import { t } from '@utils/fetch'
import {
  HOST_BGM_STATIC,
  IMG_DEFAULT,
  MODEL_COLLECTION_STATUS,
  MODEL_SUBJECT_TYPE
} from '@constants'
import { getReasonsInfo } from '../../utils'
import Sub from './sub'
import { memoStyles } from './styles'

import type { CollectionStatus, SubjectType, SubjectTypeCn } from '@types'
import type { Ctx } from '../../types'
import type { Props } from './types'

function Item({ item, index }: Props) {
  const { $, navigation } = useStore<Ctx>()

  const subject = $.subjects(item.id)
  const collection = collectionStore.collect(item.id)

  const handleManage = useCallback(() => {
    // 回调执行时组件已确定 subject 存在, 这里重读一次避免把 typeCn 的空值分支带进依赖
    const subject = $.subjects(item.id)
    if (!subject) return

    uiStore.showManageModal(
      {
        subjectId: item.id,
        title: item.name,
        action: getAction(MODEL_SUBJECT_TYPE.getTitle<SubjectTypeCn>(subject.type)),
        status: MODEL_COLLECTION_STATUS.getValue<CollectionStatus>(collection)
      },
      '猜你喜欢'
    )
  }, [$, item.id, item.name, collection])

  if (!subject || $.state.type !== MODEL_SUBJECT_TYPE.getLabel<SubjectType>(subject.type)) {
    return null
  }

  if (collection && !systemStore.setting.likeCollected) return null

  const styles = memoStyles()

  // 快照数据可能缺失封面, 拼出 /m/.jpg 这类空地址会一直请求失败触发退避重试
  const image = !item.image
    ? IMG_DEFAULT
    : item.image.includes('//')
    ? item.image
    : `${HOST_BGM_STATIC}/pic/cover/m/${item.image}.jpg`
  const typeCn = MODEL_SUBJECT_TYPE.getTitle<SubjectTypeCn>(subject.type)
  const action = getAction(typeCn)

  const isMusic = typeCn === '音乐'
  let { width } = styles.cover
  if (isMusic) width = Math.floor(width * 1.1)
  const height = isMusic ? width : styles.cover.height

  let size = 13
  if (item.name.length >= 30) {
    size = 10
  } else if (item.name.length >= 20) {
    size = 12
  }

  return (
    <Flex style={styles.item} align='start'>
      <InView y={height * index + 1}>
        <Cover
          src={image}
          width={width}
          height={height}
          radius
          type={typeCn}
          cdn={!x18(item.id, item.name)}
          onPress={() => {
            navigation.push('Subject', {
              subjectId: item.id,
              _cn: item.name,
              _image: getCoverSrc(image, width),
              _type: typeCn
            })

            t('猜你喜欢.跳转', {
              subjectId: item.id,
              userId: $.userId
            })
          }}
        />
      </InView>
      <Flex.Item>
        <Flex
          style={[
            styles.body,
            {
              minHeight: isMusic ? height - 10 : height
            }
          ]}
          direction='column'
          justify='between'
          align='start'
        >
          <Flex direction='column' align='start'>
            <Text style={styles.title} size={size} bold numberOfLines={2}>
              {item.name}
              {!!subject.year && (
                <Text size={size} bold>
                  {' '}
                  ({subject.year})
                </Text>
              )}
            </Text>
            <View style={styles.manage}>
              <Manage
                subjectId={item.id}
                collection={collection}
                typeCn={typeCn}
                horizontal
                onPress={handleManage}
              />
            </View>
          </Flex>
          <View style={styles.extra}>
            {!!subject.total && (
              <Flex>
                <Rank value={subject.rank} />
                <Stars value={subject.score} />
                <Text style={_.ml.xs} type='sub' size={11} bold>
                  ({subject.total})
                </Text>
              </Flex>
            )}
            <Sub name={item.name} relates={item.relates} action={action} />
          </View>
        </Flex>
      </Flex.Item>
      <Rate
        value={item.rate}
        onPress={() => {
          alert(getReasonsInfo(item.reasons, false).join('\n'), item.name)
        }}
      />
    </Flex>
  )
}

export default observer(Item)
