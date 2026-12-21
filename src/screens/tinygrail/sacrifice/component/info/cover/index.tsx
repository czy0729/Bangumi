/*
 * @Author: czy0729
 * @Date: 2024-03-07 05:28:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:49:13
 *
 * 圣殿封面，无圣殿封面时回落角色图
 */
import { useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Image, Text } from '@components'
import { useStore } from '@stores'
import { tinygrailOSS } from '@utils'
import TempleFrame from '@tinygrail/_/item-temple/cover/frame'
import { COVER, memoStyles } from '../styles'

import type { Ctx } from '../../../types'
import { FRAME } from '@tinygrail/ui'

function Cover() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const [height, setHeight] = useState<number>(COVER.height)
  const cover = $.myTemple.cover || $.icon
  if (!cover) {
    return (
      <View style={styles.cover}>
        <Text style={styles.gold} size={30} align='center' bold>
          {$.name?.slice(0, 1) || '—'}
        </Text>
      </View>
    )
  }

  const { level, refine } = $.myTemple
  const framed = level != null || !!refine
  const inset = framed ? FRAME * 2 : 0
  const src = tinygrailOSS(cover, 480)
  const image = (
    <Image
      style={styles.coverImage}
      src={src}
      size={styles.cover.width - inset}
      height={height - inset}
      radius={framed ? 0 : styles.cover.borderRadius}
      resizeMode='cover'
      imageViewer
      imageViewerSrc={src}
      skeletonType='tinygrail'
      event={{
        id: '资产重组.封面图查看',
        data: { monoId: $.monoId }
      }}
    />
  )
  return (
    <View style={styles.cover} onLayout={event => setHeight(event.nativeEvent.layout.height)}>
      {framed ? (
        <TempleFrame level={level} refine={refine}>
          {image}
        </TempleFrame>
      ) : (
        image
      )}
    </View>
  )
}

export default observer(Cover)