/*
 * @Author: czy0729
 * @Date: 2022-11-11 19:53:43
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-06-07 21:00:18
 */
import { useMemo } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Cover, Flex, ScrollView, Touchable } from '@components'
import { getCoverSrc } from '@components/cover/utils'
import { _ } from '@stores'
import { findSubjectCn } from '@utils'
import { IMG_HEIGHT_SM, IMG_WIDTH_SM } from '@constants'
import { AVATAR_COVER_WIDTH } from '../ds'
import { matchSubjectId } from '../utils'
import { styles } from './styles'

import type { Props } from './types'

function Images({ type, image, p3Text, p3Url, onNavigate }: Props) {
  const isAvatar = !String(!!p3Url.length && p3Url[0]).includes('subject')

  /** 逐张图的点击回调, 按图片列表一次性生成 */
  const handlers = useMemo(
    () =>
      image.map((item, index) => () => {
        const url = (!!p3Url.length && p3Url[index]) || ''
        const subjectId = matchSubjectId(url)

        onNavigate(url, {
          _cn: findSubjectCn(!!p3Text.length && p3Text[index], subjectId),
          _jp: !!p3Text.length && p3Text[index],
          _name: !!p3Text.length && p3Text[index],
          _image: isAvatar ? item : getCoverSrc(item, IMG_WIDTH_SM),
          _type: type
        })
      }),
    [image, isAvatar, onNavigate, p3Text, p3Url, type]
  )

  const images = image.map((item: string, index: number) => {
    return (
      <View key={item || index}>
        <Touchable style={type ? styles.type : styles.image} animate onPress={handlers[index]}>
          <Cover
            src={item}
            size={isAvatar ? AVATAR_COVER_WIDTH : IMG_WIDTH_SM}
            height={isAvatar ? AVATAR_COVER_WIDTH : IMG_HEIGHT_SM}
            radius={_.radiusSm}
            type={type}
          />
        </Touchable>
      </View>
    )
  })

  if (image.length <= 3) return <Flex style={_.mt.sm}>{images}</Flex>

  // 有一次性操作很多条目很多图片的情况, 水平滚动比较合适
  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.images}
      horizontal
      showMask={false}
    >
      {images}
    </ScrollView>
  )
}

export default observer(Images)
